import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import SettlementScreen from '../../app/cobro/[sessionId]';
import type { Controller } from '../../src/db/schema';
import { listSessionControllers, replaceController } from '../../src/services/controllerService';
import { registerPayment } from '../../src/services/paymentService';
import {
  type ActiveSession,
  endSessionForPayment,
  extendSession,
  getSessionDetail,
} from '../../src/services/sessionService';

// Prefixed with "mock" so jest allows the factory to reference it.
const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ sessionId: 'session-1' }),
  useRouter: () => ({ back: mockBack }),
}));
jest.mock('../../src/services/sessionService', () => ({
  getSessionDetail: jest.fn(),
  endSessionForPayment: jest.fn(),
  extendSession: jest.fn(),
}));
jest.mock('../../src/services/paymentService', () => ({ registerPayment: jest.fn() }));
jest.mock('../../src/services/customerService', () => ({ listCustomers: jest.fn(async () => []) }));
jest.mock('../../src/services/settingsService', () => ({
  getSettings: jest.fn(
    async () => jest.requireActual('../../src/services/settings').DEFAULT_SETTINGS,
  ),
}));
jest.mock('../../src/services/consoleService', () => ({ listConsoles: jest.fn() }));
jest.mock('../../src/services/healthService', () => ({ listEquipment: jest.fn() }));
jest.mock('../../src/services/shiftService', () => ({ getShiftSummary: jest.fn() }));
jest.mock('../../src/services/controllerService', () => ({
  listSessionControllers: jest.fn(),
  replaceController: jest.fn(),
}));

const NOW = Date.now();

const session: ActiveSession = {
  id: 'session-1',
  consoleId: 'console-1',
  consoleName: 'MAQ #1',
  consoleType: 'ps5',
  controllerCount: 1,
  mode: 'fijo_60',
  durationMs: 3_600_000,
  startedAt: NOW,
  endedAt: null,
  status: 'activa',
  totalCents: 1000,
  playedMinutes: null,
  chargedMinutes: null,
  penaltyCents: null,
  rateSnapshot: [
    { blockMinutes: 15, priceCents: 250, extraControllerCents: 150 },
    { blockMinutes: 30, priceCents: 500, extraControllerCents: 250 },
    { blockMinutes: 45, priceCents: 750, extraControllerCents: 350 },
    { blockMinutes: 60, priceCents: 1000, extraControllerCents: 450 },
    { blockMinutes: 120, priceCents: 1900, extraControllerCents: 850 },
  ],
  createdAt: NOW,
  updatedAt: NOW,
  syncStatus: 'pendiente',
};

function controller(id: string, label: string, status: Controller['status']): Controller {
  return {
    id,
    label,
    status,
    consoleId: 'console-1',
    usageMinutes: 0,
    createdAt: NOW,
    updatedAt: NOW,
    syncStatus: 'pendiente',
  };
}

const lent = controller('c1', 'Mando 1', 'en_uso');
const free = controller('c2', 'Mando 2', 'operativo');

let client: QueryClient;

beforeEach(() => {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: 0 } },
  });
  jest.mocked(getSessionDetail).mockResolvedValue(session);
  jest.mocked(listSessionControllers).mockResolvedValue({ inUse: [lent], available: [free] });
  jest.mocked(replaceController).mockReset().mockResolvedValue({ ok: true });
  jest.mocked(endSessionForPayment).mockReset();
  jest.mocked(extendSession).mockReset();
  jest.mocked(registerPayment).mockReset();
  mockBack.mockClear();
});

afterEach(() => client.clear());

async function renderScreen() {
  await render(
    <QueryClientProvider client={client}>
      <SettlementScreen />
    </QueryClientProvider>,
  );
}

// The first render of the suite is slow on a cold CI runner: wait longer than the default second.
const findChangeButton = () => screen.findByTestId('cambiar-mando-c1', {}, { timeout: 4000 });

async function chooseReplacement() {
  await fireEvent.press(await findChangeButton());
  await fireEvent.press(screen.getByTestId('mando-nuevo-c2'));
}

describe('controller replacement on the session screen (HU-015)', () => {
  it('lists only the free controllers of the console after "Cambiar mando"', async () => {
    await renderScreen();

    await fireEvent.press(await findChangeButton());

    expect(screen.getByTestId('mando-nuevo-c2')).toBeTruthy();
    expect(screen.queryByTestId('mando-nuevo-c1')).toBeNull();
  });

  it('replaces the controller only after confirming', async () => {
    await renderScreen();
    await chooseReplacement();
    expect(replaceController).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId('confirmar'));

    await waitFor(() => expect(replaceController).toHaveBeenCalledWith('session-1', 'c1', 'c2'));
  });

  it('shows why a replacement was rejected', async () => {
    jest.mocked(replaceController).mockResolvedValue({
      ok: false,
      reason: 'mando_no_disponible',
      message: 'El mando elegido no está disponible en esta consola',
    });
    await renderScreen();
    await chooseReplacement();

    await fireEvent.press(screen.getByTestId('confirmar'));

    expect(
      await screen.findByText('El mando elegido no está disponible en esta consola'),
    ).toBeTruthy();
  });

  it('says so when the console has no free controllers', async () => {
    jest.mocked(listSessionControllers).mockResolvedValue({ inUse: [lent], available: [] });
    await renderScreen();

    await fireEvent.press(await findChangeButton());

    expect(screen.getByText('No hay mandos libres en esta consola.')).toBeTruthy();
  });

  it('is not offered once the session is finished', async () => {
    jest.mocked(getSessionDetail).mockResolvedValue({
      ...session,
      status: 'por_cobrar',
      endedAt: NOW,
    });
    await renderScreen();

    await screen.findAllByText('Por cobrar');
    expect(screen.queryByTestId('cambiar-mando-c1')).toBeNull();
  });
});

describe('settlement flow on the session screen (HU-005, HU-006, HU-009)', () => {
  const payable = { ...session, status: 'por_cobrar' as const, endedAt: NOW };

  it('finishes the session only after confirming', async () => {
    jest.mocked(endSessionForPayment).mockResolvedValue({ ok: true, session: payable });
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('finalizar-sesion', {}, { timeout: 4000 }));
    expect(endSessionForPayment).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId('confirmar'));

    await waitFor(() => expect(endSessionForPayment).toHaveBeenCalledWith('session-1'));
  });

  it('shows why finishing was rejected', async () => {
    jest.mocked(endSessionForPayment).mockResolvedValue({
      ok: false,
      reason: 'sesion_no_activa',
      message: 'La sesión ya no está activa',
    } as never);
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('finalizar-sesion', {}, { timeout: 4000 }));
    await fireEvent.press(screen.getByTestId('confirmar'));

    expect(await screen.findByText('La sesión ya no está activa')).toBeTruthy();
  });

  it('extends the time of a fixed session', async () => {
    jest.mocked(extendSession).mockResolvedValue({ ok: true } as never);
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('extender-30', {}, { timeout: 4000 }));

    await waitFor(() => expect(extendSession).toHaveBeenCalledWith('session-1', 30));
  });

  it('shows why an extension was rejected', async () => {
    jest.mocked(extendSession).mockResolvedValue({
      ok: false,
      reason: 'no_extensible',
      message: 'No se puede extender esta sesión',
    } as never);
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('extender-30', {}, { timeout: 4000 }));

    expect(await screen.findByText('No se puede extender esta sesión')).toBeTruthy();
  });

  it('charges a finished session in cash and goes back', async () => {
    jest.mocked(getSessionDetail).mockResolvedValue(payable);
    jest.mocked(registerPayment).mockResolvedValue({ ok: true } as never);
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('metodo-efectivo', {}, { timeout: 4000 }));
    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));

    await waitFor(() => expect(registerPayment).toHaveBeenCalled());
    expect(jest.mocked(registerPayment).mock.calls[0]?.[0]).toEqual({
      sessionId: 'session-1',
      payments: [{ method: 'efectivo', amountCents: 1000 }],
    });
    await waitFor(() => expect(mockBack).toHaveBeenCalled());
  });

  it('keeps the screen and shows the reason when the payment is rejected', async () => {
    jest.mocked(getSessionDetail).mockResolvedValue(payable);
    jest.mocked(registerPayment).mockResolvedValue({
      ok: false,
      reason: 'sesion_no_por_cobrar',
      message: 'La sesión no está por cobrar',
    } as never);
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('metodo-yape', {}, { timeout: 4000 }));
    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));

    expect(await screen.findByText('La sesión no está por cobrar')).toBeTruthy();
    expect(mockBack).not.toHaveBeenCalled();
  });

  it('says a paid session is already charged', async () => {
    jest
      .mocked(getSessionDetail)
      .mockResolvedValue({ ...session, status: 'cobrada', endedAt: NOW });
    await renderScreen();

    expect(
      await screen.findByText('Esta sesión ya está cobrada.', {}, { timeout: 4000 }),
    ).toBeTruthy();
  });

  it('says so when the session does not exist', async () => {
    jest.mocked(getSessionDetail).mockResolvedValue(undefined as never);
    await renderScreen();

    expect(await screen.findByText('La sesión no existe.', {}, { timeout: 4000 })).toBeTruthy();
  });

  it('goes back from the header', async () => {
    await renderScreen();

    await fireEvent.press(await screen.findByLabelText('Volver', {}, { timeout: 4000 }));

    expect(mockBack).toHaveBeenCalled();
  });

  it('does not finish the session when the confirmation is cancelled', async () => {
    await renderScreen();

    await fireEvent.press(await screen.findByTestId('finalizar-sesion', {}, { timeout: 4000 }));
    await fireEvent.press(screen.getByText('Cancelar'));

    expect(endSessionForPayment).not.toHaveBeenCalled();
  });
});
