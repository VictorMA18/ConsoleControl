import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Vibration } from 'react-native';

import ConsoleWallScreen from '../../app/(tabs)/index';
import { type ConsoleWithStock, listConsoles } from '../../src/services/consoleService';
import {
  type ActiveSession,
  listActiveSessions,
  listPendingSessions,
} from '../../src/services/sessionService';
import { useWallFilterStore } from '../../src/stores/wallFilterStore';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  Link: ({ children }: { children: ReactNode }) => {
    const { Text } = jest.requireActual('react-native');
    return <Text>{children}</Text>;
  },
  Stack: { Screen: () => null },
  useRouter: () => ({ push: mockPush }),
}));
jest.mock('../../src/services/consoleService', () => ({ listConsoles: jest.fn() }));
// El aviso de mantenimiento (HU-014) lee el semáforo; en estas pruebas no hay alertas.
jest.mock('../../src/services/healthService', () => ({ listEquipment: jest.fn(async () => []) }));
jest.mock('../../src/services/maintenanceService', () => ({
  listMaintenances: jest.fn(async () => []),
}));
// Umbrales configurables (HU-013): los de siempre.
jest.mock('../../src/services/settingsService', () => ({
  getSettings: jest.fn(
    async () => jest.requireActual('../../src/services/settings').DEFAULT_SETTINGS,
  ),
}));
jest.mock('../../src/services/sessionService', () => ({
  listActiveSessions: jest.fn(),
  listPendingSessions: jest.fn(),
  // Tarifa por hora de las tarjetas libres; sin esta función TanStack Query avisa en cada render.
  listHourlyPrices: jest.fn(async () => ({})),
}));

// Counts how many times each card draws its platform badge (one per card render), for T15.
const mockBadgeRenders = jest.fn();
jest.mock('../../src/components/PlatformBadge', () => {
  const actual = jest.requireActual('../../src/components/PlatformBadge');
  return {
    ...actual,
    PlatformBadge: (props: { consoleType: string }) => {
      mockBadgeRenders(props.consoleType);
      return actual.PlatformBadge(props);
    },
  };
});

const NOW = 1_760_000_000_000;

function consoleRow(id: string, name: string, consoleType: ConsoleWithStock['consoleType']) {
  return {
    id,
    name,
    consoleType,
    status: 'disponible',
    usageMinutes: 0,
    createdAt: NOW,
    updatedAt: NOW,
    syncStatus: 'pendiente',
    operationalControllers: 4,
  } satisfies ConsoleWithStock;
}

const inventory = [
  consoleRow('9be9a615-3d18-4f92-a2fe-bfef68268278', 'PS4 #1', 'ps4'),
  consoleRow('551f976b-9f52-4e32-9db4-a2c938431f4f', 'PS5 #1', 'ps5'),
];

let client: QueryClient;

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  jest.mocked(listConsoles).mockResolvedValue(inventory);
  jest.mocked(listActiveSessions).mockResolvedValue([]);
  jest.mocked(listPendingSessions).mockResolvedValue([]);
  useWallFilterStore.setState({ consoleType: null });
  mockPush.mockClear();
});

afterEach(() => client.clear());

async function renderWall() {
  await render(
    <QueryClientProvider client={client}>
      <ConsoleWallScreen />
    </QueryClientProvider>,
  );
  await screen.findByText('PS4 #1');
}

describe('muro de consolas (T07)', () => {
  it('muestra todas las consolas del inventario con su estado', async () => {
    await renderWall();

    expect(screen.getByText('PS5 #1')).toBeTruthy();
    expect(screen.getAllByTestId(/^estado-/)).toHaveLength(2);
  });

  it('filtra por tipo de consola', async () => {
    await renderWall();

    await fireEvent.press(screen.getByText('PS5'));

    expect(screen.queryByText('PS4 #1')).toBeNull();
    expect(screen.getByText('PS5 #1')).toBeTruthy();
  });

  it('el botón de la cabecera abre el catálogo de juegos (HU-016)', async () => {
    await renderWall();

    await fireEvent.press(screen.getByTestId('abrir-catalogo'));

    expect(mockPush).toHaveBeenCalledWith('/catalogo');
  });

  it('al tocar una consola abre su diálogo de sesión', async () => {
    await renderWall();

    await fireEvent.press(screen.getByText('PS5 #1'));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/sesion/[consoleId]',
      params: { consoleId: '551f976b-9f52-4e32-9db4-a2c938431f4f' },
    });
  });
});

describe('muro con varias sesiones (T11, TW-93)', () => {
  it('muestra un cronómetro por consola con 4 sesiones simultáneas', async () => {
    const ids = [
      '9be9a615-3d18-4f92-a2fe-bfef68268278',
      '551f976b-9f52-4e32-9db4-a2c938431f4f',
      '95bce93b-3e0a-401d-b7a6-65ae769ece61',
      'fb64a232-3044-4929-99c9-8a0c7203cdac',
    ];
    const busy = ids.map((id, i) => ({
      ...consoleRow(id, `Consola ${i + 1}`, 'ps4'),
      status: 'en_juego' as const,
    }));
    const sessions = ids.map((consoleId, i): ActiveSession => ({
      id: `sesion-${i}`,
      consoleId,
      consoleName: `Consola ${i + 1}`,
      consoleType: 'ps4',
      rateSnapshot: [],
      controllerCount: 1,
      mode: 'libre',
      durationMs: null,
      startedAt: Date.now() - (i + 1) * 60_000,
      endedAt: null,
      status: 'activa',
      totalCents: 0,
      playedMinutes: null,
      chargedMinutes: null,
      penaltyCents: null,
      createdAt: NOW,
      updatedAt: NOW,
      syncStatus: 'pendiente',
    }));
    jest.mocked(listConsoles).mockResolvedValue(busy);
    jest.mocked(listActiveSessions).mockResolvedValue(sessions);

    await render(
      <QueryClientProvider client={client}>
        <ConsoleWallScreen />
      </QueryClientProvider>,
    );

    for (const id of ids) {
      expect(await screen.findByTestId(`cronometro-${id}`)).toBeTruthy();
    }
    expect(screen.getAllByTestId(/^estado-/)).toHaveLength(4);
  });
});

describe('alerta de vencimiento en el muro (T16)', () => {
  const MINUTE = 60_000;

  beforeEach(() => jest.useFakeTimers({ now: NOW }));
  afterEach(() => jest.useRealTimers());

  it('CP-009 vibra una vez y muestra el aviso cuando faltan 5 minutos', async () => {
    const vibrate = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
    const ps5 = { ...inventory[1], status: 'en_juego' as const };
    jest.mocked(listConsoles).mockResolvedValue([inventory[0], ps5]);
    jest.mocked(listActiveSessions).mockResolvedValue([
      {
        id: 'sesion-ps5',
        consoleId: ps5.id,
        consoleName: 'PS5 #1',
        consoleType: 'ps5',
        rateSnapshot: [],
        controllerCount: 1,
        mode: 'fijo_30',
        durationMs: 30 * MINUTE,
        startedAt: NOW - 24 * MINUTE,
        endedAt: null,
        status: 'activa',
        totalCents: 500,
        playedMinutes: null,
        chargedMinutes: null,
        penaltyCents: null,
        createdAt: NOW,
        updatedAt: NOW,
        syncStatus: 'pendiente',
      },
    ]);
    await render(
      <QueryClientProvider client={client}>
        <ConsoleWallScreen />
      </QueryClientProvider>,
    );
    await screen.findByText('PS5 #1');
    expect(vibrate).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(MINUTE + 1_000);
    });

    // El aviso muestra la máquina y el mensaje en dos líneas; el texto completo va en su etiqueta.
    expect(screen.getByLabelText('PS5 #1: faltan 5 minutos o menos')).toBeTruthy();
    expect(screen.getByTestId('ambar-titilante')).toBeTruthy();
    expect(vibrate).toHaveBeenCalledTimes(1);
    // T13 (Fase 4): the notices keep a gap below them, so the cards do not touch their edge when
    // the wall scrolls.
    expect(screen.getByTestId('avisos-muro').props.className).toContain('pb-3');

    await act(async () => {
      jest.advanceTimersByTime(30_000);
    });
    expect(vibrate).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId('aviso-alerta'));
    expect(screen.queryByTestId('aviso-alerta')).toBeNull();
    expect(screen.queryByTestId('avisos-muro')).toBeNull();
  });
});

// T15 (Fase 4): the whole wall used to redraw every second because the alert check used the clock
// in the screen itself. Free cards have nothing that changes with time.
describe('wall rendering (T15)', () => {
  beforeEach(() => jest.useFakeTimers({ now: NOW }));
  afterEach(() => jest.useRealTimers());

  it('does not redraw the free cards every second', async () => {
    await render(
      <QueryClientProvider client={client}>
        <ConsoleWallScreen />
      </QueryClientProvider>,
    );
    await screen.findByText('PS5 #1');
    await act(async () => {
      jest.advanceTimersByTime(100);
    });
    mockBadgeRenders.mockClear();

    await act(async () => {
      jest.advanceTimersByTime(5_000);
    });

    expect(mockBadgeRenders).not.toHaveBeenCalled();
  });
});
