import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import ConfigurationScreen from '../../app/configuracion';
import { createPin, hasPin, verifyPin } from '../../src/services/pinService';
import { listRates, saveConfiguration } from '../../src/services/settingsService';

jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn() }) }));
jest.mock('react-native-keyboard-controller', () => ({
  KeyboardAwareScrollView: jest.requireActual('react-native').ScrollView,
}));
jest.mock('../../src/services/pinService', () => ({
  hasPin: jest.fn(),
  createPin: jest.fn(async () => {}),
  verifyPin: jest.fn(),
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

async function unlock() {
  await fireEvent.changeText(await find('pin'), '4821');
  await fireEvent.press(screen.getByTestId('entrar'));
  await find('guardar-configuracion');
}

describe('configuration of rates and rules screen (HU-013)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(hasPin).mockResolvedValue(true);
    jest.mocked(verifyPin).mockResolvedValue({ ok: true });
    jest
      .mocked(listRates)
      .mockResolvedValue([
        rate(15, 250, 150),
        rate(30, 500, 250),
        rate(60, 1000, 450),
        rate(120, 1900, 850),
      ] as never);
  });

  it('asks to create the PIN the first time, typed twice', async () => {
    jest.mocked(hasPin).mockResolvedValue(false);
    await show();

    await fireEvent.changeText(await find('pin'), '4821');
    await fireEvent.changeText(screen.getByTestId('pin-repetido'), '4822');
    await fireEvent.press(screen.getByTestId('entrar'));
    expect(await screen.findByText('Los PIN no coinciden')).toBeTruthy();
    expect(createPin).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByTestId('pin-repetido'), '4821');
    await fireEvent.press(screen.getByTestId('entrar'));
    await find('guardar-configuracion');
    expect(createPin).toHaveBeenCalledWith('4821');
  });

  it('keeps the values hidden with a wrong PIN', async () => {
    jest.mocked(verifyPin).mockResolvedValue({ ok: false, reason: 'incorrect', attemptsLeft: 2 });
    await show();

    await fireEvent.changeText(await find('pin'), '1111');
    await fireEvent.press(screen.getByTestId('entrar'));

    expect(await screen.findByText('PIN incorrecto. Quedan 2 intentos.')).toBeTruthy();
    expect(screen.queryByTestId('guardar-configuracion')).toBeNull();
  });

  it('shows the current values and saves the edited ones', async () => {
    await show();
    await unlock();

    expect(screen.getByTestId('ps5-60-precio').props.value).toBe('10.00');
    expect(screen.getByTestId('limite-credito').props.value).toBe('5.00');
    expect(screen.getByTestId('horas-limpieza').props.value).toBe('150');
    // Only the blocks that change an amount are editable.
    expect(screen.queryByTestId('ps5-15-precio')).toBeNull();

    await fireEvent.changeText(screen.getByTestId('ps5-60-precio'), '12,50');
    await fireEvent.changeText(screen.getByTestId('umbral-descuadre'), '3');
    await fireEvent.press(screen.getByTestId('guardar-configuracion'));

    await waitFor(() => expect(saveConfiguration).toHaveBeenCalledTimes(1));
    const saved = jest.mocked(saveConfiguration).mock.calls[0]![0] as {
      settings: Record<string, number>;
      rates: Record<string, unknown>[];
    };
    expect(saved.settings).toMatchObject({ auditThresholdCents: 300, creditLimitCents: 500 });
    expect(saved.rates).toContainEqual({
      consoleType: 'ps5',
      blockMinutes: 60,
      priceCents: 1250,
      extraControllerCents: 450,
    });
    expect(await screen.findByText('Cambios guardados')).toBeTruthy();
  });

  it.each([
    ['ps5-60-precio', '0', 'Debe ser mayor que 0'],
    ['ps5-30-extra', '-1', 'No puede ser negativo'],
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
