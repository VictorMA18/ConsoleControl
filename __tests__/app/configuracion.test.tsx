import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';

import ConfigurationScreen from '../../app/configuracion';
import {
  changePin,
  createPin,
  hasPin,
  hasRecoveryCode,
  regenerateRecoveryCode,
  resetPinWithRecoveryCode,
  verifyPin,
} from '../../src/services/pinService';
import { listRates, saveConfiguration } from '../../src/services/settingsService';

jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn() }) }));
jest.mock('react-native-keyboard-controller', () => ({
  KeyboardAwareScrollView: jest.requireActual('react-native').ScrollView,
}));
jest.mock('../../src/services/pinService', () => ({
  formatRecoveryCode: jest.requireActual('../../src/services/pinService').formatRecoveryCode,
  hasPin: jest.fn(),
  hasRecoveryCode: jest.fn(),
  createPin: jest.fn(async () => 'ABCDEFGH'),
  verifyPin: jest.fn(),
  changePin: jest.fn(),
  resetPinWithRecoveryCode: jest.fn(),
  regenerateRecoveryCode: jest.fn(async () => 'KMNPQRST'),
}));
jest.mock('../../src/services/settingsService', () => ({
  getSettings: jest.fn(
    async () => jest.requireActual('../../src/services/settings').DEFAULT_SETTINGS,
  ),
  listRates: jest.fn(),
  saveConfiguration: jest.fn(async () => ({ ok: true })),
}));

const rate = (blockMinutes: number, priceCents: number, extraControllerCents: number) => ({
  id: String(blockMinutes),
  consoleType: 'ps5',
  blockMinutes,
  priceCents,
  extraControllerCents,
});

const find = (testID: string) => screen.findByTestId(testID, undefined, { timeout: 4000 });

async function show() {
  // gcTime 0 also for mutations: their default keeps a 5 minute timer and Jest never exits.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
  });
  await render(
    <QueryClientProvider client={client}>
      <ConfigurationScreen />
    </QueryClientProvider>,
  );
}

// The configuration also reads whether there is a recovery code (PinSettings): let that answer
// arrive inside act, or it lands after the test and React warns.
async function findConfiguration() {
  await find('guardar-configuracion');
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
}

async function unlock() {
  await fireEvent.changeText(await find('pin'), '4821');
  await fireEvent.press(screen.getByTestId('entrar'));
  await findConfiguration();
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(hasPin).mockResolvedValue(true);
  jest.mocked(hasRecoveryCode).mockResolvedValue(true);
  jest.mocked(verifyPin).mockResolvedValue({ ok: true });
  jest
    .mocked(listRates)
    .mockResolvedValue([
      rate(15, 250, 100),
      rate(30, 500, 100),
      rate(60, 1000, 100),
      rate(120, 1900, 100),
    ] as never);
});

describe('PIN of the configuration screen (HU-013)', () => {
  it('asks to create the PIN the first time, typed twice, and shows the recovery code once', async () => {
    jest.mocked(hasPin).mockResolvedValue(false);
    await show();

    await fireEvent.changeText(await find('pin'), '4821');
    await fireEvent.changeText(screen.getByTestId('pin-repetido'), '4822');
    await fireEvent.press(screen.getByTestId('entrar'));
    expect(await screen.findByText('Los PIN no coinciden')).toBeTruthy();
    expect(createPin).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByTestId('pin-repetido'), '4821');
    await fireEvent.press(screen.getByTestId('entrar'));

    expect(await find('codigo-recuperacion-nuevo')).toHaveTextContent('ABCD-EFGH');
    expect(createPin).toHaveBeenCalledWith('4821');
    expect(screen.queryByTestId('guardar-configuracion')).toBeNull();
    await fireEvent.press(screen.getByTestId('codigo-anotado'));
    await findConfiguration();
  });

  it('keeps the values hidden with a wrong PIN', async () => {
    jest.mocked(verifyPin).mockResolvedValue({ ok: false, reason: 'incorrect', attemptsLeft: 2 });
    await show();

    await fireEvent.changeText(await find('pin'), '1111');
    await fireEvent.press(screen.getByTestId('entrar'));

    expect(await screen.findByText('PIN incorrecto. Quedan 2 intentos.')).toBeTruthy();
    expect(screen.queryByTestId('guardar-configuracion')).toBeNull();
  });

  // L26: «Olvidé mi PIN» con el código de recuperación.
  it('sets a new PIN with the recovery code and shows the new code once', async () => {
    jest
      .mocked(resetPinWithRecoveryCode)
      .mockResolvedValueOnce({ ok: false, reason: 'incorrect', attemptsLeft: 2 })
      .mockResolvedValueOnce({ ok: true, recoveryCode: 'KMNPQRST' });
    await show();

    await fireEvent.press(await find('olvide-pin'));
    await fireEvent.changeText(screen.getByTestId('codigo-recuperacion'), 'abcd-efgx');
    await fireEvent.changeText(screen.getByTestId('pin-nuevo'), '7777');
    await fireEvent.changeText(screen.getByTestId('pin-nuevo-repetido'), '7777');
    await fireEvent.press(screen.getByTestId('restablecer-pin'));
    expect(await screen.findByText('Código incorrecto. Quedan 2 intentos.')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('codigo-recuperacion'), 'abcd-efgh');
    await fireEvent.press(screen.getByTestId('restablecer-pin'));

    expect(await find('codigo-recuperacion-nuevo')).toHaveTextContent('KMNP-QRST');
    expect(resetPinWithRecoveryCode).toHaveBeenLastCalledWith('abcd-efgh', '7777');
    await fireEvent.press(screen.getByTestId('codigo-anotado'));
    await findConfiguration();
  });

  it('does not reset the PIN when the new ones do not match', async () => {
    await show();

    await fireEvent.press(await find('olvide-pin'));
    await fireEvent.changeText(screen.getByTestId('codigo-recuperacion'), 'ABCDEFGH');
    await fireEvent.changeText(screen.getByTestId('pin-nuevo'), '7777');
    await fireEvent.changeText(screen.getByTestId('pin-nuevo-repetido'), '7778');
    await fireEvent.press(screen.getByTestId('restablecer-pin'));

    expect(await screen.findByText('Los PIN no coinciden')).toBeTruthy();
    expect(resetPinWithRecoveryCode).not.toHaveBeenCalled();
  });
});

describe('configuration of rates and rules screen (HU-013)', () => {
  // L24: «solo se cambiara esto mismo el por hora apartir de eso saldran los otros».
  it('edits only the hourly price and the extra controller, with the derived prices in view', async () => {
    await show();
    await unlock();

    expect(screen.getByTestId('ps5-60-precio').props.value).toBe('10.00');
    expect(screen.getByTestId('ps5-60-extra').props.value).toBe('1.00');
    expect(screen.getByTestId('ps5-30min')).toHaveTextContent('S/ 5.00');
    expect(screen.getByTestId('ps5-2h')).toHaveTextContent('S/ 20.00');
    expect(screen.getByTestId('ps5-por-minuto')).toHaveTextContent('≈ S/ 0.17');
    for (const block of [15, 30, 45, 120]) {
      expect(screen.queryByTestId(`ps5-${block}-precio`)).toBeNull();
      expect(screen.queryByTestId(`ps5-${block}-extra`)).toBeNull();
    }

    await fireEvent.changeText(screen.getByTestId('ps5-60-precio'), '12');

    expect(screen.getByTestId('ps5-30min')).toHaveTextContent('S/ 6.00');
    expect(screen.getByTestId('ps5-2h')).toHaveTextContent('S/ 24.00');
    expect(screen.getByTestId('ps5-por-minuto')).toHaveTextContent('≈ S/ 0.20');
  });

  it('shows sections for prices, rules and PIN', async () => {
    await show();
    await unlock();

    for (const title of ['Precios', 'Reglas', 'PIN']) {
      expect(screen.getByText(title)).toBeTruthy();
    }
  });

  // L26: «el boton de guardar tenemos que scrolear para guardar».
  it('keeps «Guardar» fixed below, outside the scrolling content', async () => {
    await show();
    await unlock();

    expect(
      within(screen.getByTestId('configuracion-contenido')).queryByTestId('guardar-configuracion'),
    ).toBeNull();
  });

  it('shows the current values and saves the edited ones', async () => {
    await show();
    await unlock();

    expect(screen.getByTestId('limite-credito').props.value).toBe('5.00');
    expect(screen.getByTestId('horas-limpieza').props.value).toBe('150');

    await fireEvent.changeText(screen.getByTestId('ps5-60-precio'), '12,50');
    await fireEvent.changeText(screen.getByTestId('umbral-descuadre'), '3');
    await fireEvent.press(screen.getByTestId('guardar-configuracion'));

    await waitFor(() => expect(saveConfiguration).toHaveBeenCalledTimes(1));
    const saved = jest.mocked(saveConfiguration).mock.calls[0]![0] as {
      settings: Record<string, number>;
      rates: Record<string, unknown>[];
    };
    expect(saved.settings).toMatchObject({ auditThresholdCents: 300, creditLimitCents: 500 });
    expect(saved.rates).toEqual([
      { consoleType: 'ps5', blockMinutes: 60, priceCents: 1250, extraControllerCents: 100 },
    ]);
    expect(await screen.findByText('Cambios guardados')).toBeTruthy();
  });

  it.each([
    ['ps5-60-precio', '0', 'Debe ser mayor que 0'],
    ['ps5-60-extra', '-1', 'No puede ser negativo'],
    ['limite-credito', '', 'Escribe un número válido'],
    ['horas-pasta', '1.5', 'Escribe un número válido'],
  ])('does not save %s = "%s" and says why', async (field, value, message) => {
    await show();
    await unlock();

    await fireEvent.changeText(screen.getByTestId(field), value);
    await fireEvent.press(screen.getByTestId('guardar-configuracion'));

    expect(await screen.findByText(message)).toBeTruthy();
    expect(saveConfiguration).not.toHaveBeenCalled();
  });
});

describe('PIN section of the configuration (HU-013, L26)', () => {
  it('changes the PIN confirming the current one', async () => {
    jest
      .mocked(changePin)
      .mockResolvedValueOnce({ ok: false, reason: 'incorrect', attemptsLeft: 2 })
      .mockResolvedValueOnce({ ok: true });
    await show();
    await unlock();

    await fireEvent.changeText(screen.getByTestId('pin-actual'), '1111');
    await fireEvent.changeText(screen.getByTestId('pin-cambio'), '5555');
    await fireEvent.changeText(screen.getByTestId('pin-cambio-repetido'), '5555');
    await fireEvent.press(screen.getByTestId('cambiar-pin'));
    expect(await screen.findByText('PIN actual incorrecto. Quedan 2 intentos.')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('pin-actual'), '4821');
    await fireEvent.press(screen.getByTestId('cambiar-pin'));

    expect(await screen.findByText('PIN cambiado')).toBeTruthy();
    expect(changePin).toHaveBeenLastCalledWith('4821', '5555');
  });

  it('invites to generate a recovery code when the PIN has none, and shows it', async () => {
    jest.mocked(hasRecoveryCode).mockResolvedValue(false);
    await show();
    await unlock();

    expect(await screen.findByText(/Este PIN no tiene código de recuperación/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('generar-codigo'));

    expect(await find('codigo-recuperacion-nuevo')).toHaveTextContent('KMNP-QRST');
    expect(regenerateRecoveryCode).toHaveBeenCalledTimes(1);
  });
});
