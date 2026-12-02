import { fireEvent, render, screen } from '@testing-library/react-native';

import SummaryScreen from '../../app/(tabs)/resumen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

const mockAttention = jest.fn();
jest.mock('../../src/hooks/useAttention', () => ({ useAttention: () => mockAttention() }));
jest.mock('../../src/hooks/useCardStates', () => ({
  useCardStates: () => ['disponible', 'disponible', 'en_juego', 'por_cobrar'],
}));
jest.mock('../../src/hooks/useEquipment', () => ({
  useEquipment: () => ({
    data: [
      { status: 'disponible', controllers: [{ status: 'operativo' }, { status: 'averiado' }] },
    ],
  }),
}));
const mockMaintenance = jest.fn();
jest.mock('../../src/hooks/useMaintenance', () => ({
  useMaintenanceStatus: () => mockMaintenance(),
}));
const mockShift = jest.fn();
jest.mock('../../src/hooks/useShift', () => ({ useShiftOverview: () => mockShift() }));
const mockCustomers = jest.fn();
jest.mock('../../src/hooks/useCustomers', () => ({ useCustomers: () => mockCustomers() }));

const payment = (sessionId: string, method: string, amountCents: number) => ({
  sessionId,
  method,
  amountCents,
});

const toCharge = {
  consoleId: 'c4',
  consoleName: 'MAQ #4',
  sessionId: 's4',
  state: 'por_cobrar',
};
const expired = {
  consoleId: 'c3',
  consoleName: 'MAQ #3',
  sessionId: 's3',
  state: 'tiempo_cumplido',
};

beforeEach(() => {
  jest.clearAllMocks();
  mockAttention.mockReturnValue([toCharge, expired]);
  mockMaintenance.mockReturnValue([{ due: true }]);
  mockShift.mockReturnValue({
    data: {
      shift: { id: 'shift' },
      payments: [
        payment('s1', 'efectivo', 1000),
        payment('s2', 'yape', 500),
        payment('s5', 'fiado', 400),
      ],
      customerPayments: [{ method: 'efectivo', amountCents: 200 }],
    },
  });
  mockCustomers.mockReturnValue({ data: [{ balanceCents: 400 }, { balanceCents: 250 }] });
});

describe('Resumen (S5)', () => {
  it('orders the blocks by urgency', async () => {
    await render(<SummaryScreen />);

    const titles = screen
      .getAllByRole('header')
      .map((node) => node.props.children)
      .filter((child: unknown) => typeof child === 'string');
    expect(titles).toEqual([
      'Resumen',
      'Necesita atención',
      'Dinero del turno',
      'Consolas por estado',
      'Salud y mantenimiento',
    ]);
  });

  it('says how many consoles need attention in the header', async () => {
    await render(<SummaryScreen />);

    expect(screen.getByText('2 consolas piden atención')).toBeTruthy();
  });

  it('lists each console that needs attention with its state in text and a direct link', async () => {
    await render(<SummaryScreen />);

    const row = screen.getByTestId('atencion-c4');
    expect(row).toHaveTextContent(/MAQ\ \#4/);
    expect(row).toHaveTextContent(/Por\ cobrar/);
    expect(row).toHaveTextContent(/Cobrar/);
    expect(screen.getByTestId('atencion-c3')).toHaveTextContent(/Tiempo\ cumplido/);

    fireEvent.press(row);
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/cobro/[sessionId]',
      params: { sessionId: 's4' },
    });
  });

  it('says so when nothing needs attention', async () => {
    mockAttention.mockReturnValue([]);
    await render(<SummaryScreen />);

    expect(screen.getByText('Todo en orden')).toBeTruthy();
    expect(screen.getByText('Ninguna consola necesita atención')).toBeTruthy();
    expect(screen.queryByTestId('atencion-c4')).toBeNull();
  });

  it('shows the shift total, the expected cash and the credit still to collect', async () => {
    await render(<SummaryScreen />);

    // Total = cash 1000 + 200 payment of debt + digital 500; credit 400 does not count.
    expect(screen.getByTestId('resumen-total')).toHaveTextContent(/S\/\ 17\.00/);
    expect(screen.getByTestId('resumen-efectivo')).toHaveTextContent(/S\/\ 12\.00/);
    expect(screen.getByTestId('resumen-fiados')).toHaveTextContent(/S\/\ 6\.50/);
  });

  // The screen ignores repeated presses for 0.8 s, so each link gets its own render.
  it.each([
    ['resumen-total', '/caja'],
    ['resumen-efectivo', '/caja'],
    ['resumen-fiados', '/clientes'],
  ])('%s opens %s', async (testID, route) => {
    await render(<SummaryScreen />);

    fireEvent.press(screen.getByTestId(testID));

    expect(mockPush).toHaveBeenCalledWith(route);
  });

  it('keeps the count of consoles by state', async () => {
    await render(<SummaryScreen />);

    expect(screen.getByTestId('resumen-disponible')).toHaveTextContent('2Disponible');
    expect(screen.getByTestId('resumen-en_juego')).toHaveTextContent('1En juego');
    expect(screen.getByTestId('resumen-por_cobrar')).toHaveTextContent('1Por cobrar');
  });

  it('keeps the health summary and the link to the pending maintenance', async () => {
    await render(<SummaryScreen />);

    expect(screen.getByLabelText('1 Averiados')).toBeTruthy();
    fireEvent.press(screen.getByText('1 mantenimiento pendiente'));
    expect(mockPush).toHaveBeenCalledWith('/salud');
  });

  it('says there is no open shift', async () => {
    mockShift.mockReturnValue({ data: { shift: null, payments: [], customerPayments: [] } });
    await render(<SummaryScreen />);

    expect(screen.getByTestId('resumen-total')).toHaveTextContent(/Sin\ turno\ abierto/);
  });
});
