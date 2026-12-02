import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import SettlementScreen from '../../app/cobro/[sessionId]';
import type { Controller } from '../../src/db/schema';
import { listSessionControllers, replaceController } from '../../src/services/controllerService';
import { type ActiveSession, getSessionDetail } from '../../src/services/sessionService';

jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ sessionId: 'session-1' }),
  useRouter: () => ({ back: jest.fn() }),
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
