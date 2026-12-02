import { fireEvent, render, screen, within } from '@testing-library/react-native';

import SummaryScreen from '../../app/(tabs)/resumen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

const mockAttention = jest.fn();
jest.mock('../../src/hooks/useAttention', () => ({ useAttention: () => mockAttention() }));
const item = (
  consoleId: string,
  short: string,
  state: string,
  sessionId: string | null = null,
) => ({
  consoleId,
  name: `MAQ #${short}`,
  short,
  state,
  sessionId,
});
jest.mock('../../src/hooks/useConsoleMap', () => ({
  useConsoleMap: () => [
    item('c1', '1', 'disponible'),
    item('c2', '2', 'disponible'),
    item('c3', '3', 'en_juego', 's3'),
    item('c4', '4', 'por_cobrar', 's4'),
  ],
}));
jest.mock('../../src/hooks/useEquipment', () => ({
  useEquipment: () => ({
    data: [
      { status: 'disponible', controllers: [{ status: 'operativo' }, { status: 'averiado' }] },
      { status: 'mantenimiento', controllers: [{ status: 'en_uso' }] },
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
      'Estado de las consolas',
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

  // T14 and T21 (Fase 4): «Estado de las consolas» (formerly «Mapa del local»), one cell per console.
  it('shows a cell per console with its number and its state in the label', async () => {
    await render(<SummaryScreen />);

    expect(screen.getByTestId('mapa-c3')).toHaveTextContent('3');
    expect(screen.getByLabelText('MAQ #4, Por cobrar')).toBeTruthy();
    expect(screen.getByLabelText('MAQ #1, Disponible')).toBeTruthy();
  });

  it.each([
    ['mapa-c4', { pathname: '/cobro/[sessionId]', params: { sessionId: 's4' } }],
    ['mapa-c1', { pathname: '/sesion/[consoleId]', params: { consoleId: 'c1' } }],
  ])('%s opens the same screen as its wall card', async (testID, route) => {
    await render(<SummaryScreen />);

    fireEvent.press(screen.getByTestId(testID));

    expect(mockPush).toHaveBeenCalledWith(route);
  });

  it('keeps the count of every state in the legend', async () => {
    await render(<SummaryScreen />);

    expect(screen.getByTestId('leyenda-disponible')).toHaveTextContent('Disponible2');
    expect(screen.getByTestId('leyenda-en_juego')).toHaveTextContent('En juego1');
    expect(screen.getByTestId('leyenda-por_cobrar')).toHaveTextContent('Por cobrar1');
    expect(screen.getByTestId('leyenda-averiado')).toHaveTextContent('Averiada0');
  });

  // T21 (Fase 4): VN asked for a grid so the block looks professional and clear. Every row has five
  // equal columns (the last one is filled with empty cells, so it does not stretch) and the legend
  // has two aligned columns.
  it('lays the cells in rows of five equal columns, the last row filled with empty cells', async () => {
    await render(<SummaryScreen />);

    const rows = screen.getAllByTestId(/^mapa-fila-/);
    expect(rows).toHaveLength(1);
    expect(
      within(rows[0]).getAllByTestId(/^mapa-(c\d+|vacia-\d+)$/, { includeHiddenElements: true }),
    ).toHaveLength(5);
    expect(
      within(rows[0]).getAllByTestId(/^mapa-vacia-/, { includeHiddenElements: true }),
    ).toHaveLength(1);
  });

  it('lays the legend in two columns', async () => {
    await render(<SummaryScreen />);

    const rows = screen.getAllByTestId(/^leyenda-fila-/);
    expect(rows).toHaveLength(4);
    expect(within(rows[0]).getAllByTestId(/^leyenda-(?!fila)/)).toHaveLength(2);
  });

  it('shows the health of consoles and controllers as two bars with their counts', async () => {
    await render(<SummaryScreen />);

    expect(
      screen.getByLabelText('Consolas: 1 operativos, 1 en revisión, 0 averiados'),
    ).toBeTruthy();
    // A controller in use counts as working.
    expect(screen.getByLabelText('Mandos: 2 operativos, 0 en revisión, 1 averiados')).toBeTruthy();
    fireEvent.press(screen.getByText('1 mantenimiento pendiente'));
    expect(mockPush).toHaveBeenCalledWith('/salud');
  });

  it('says there is no open shift', async () => {
    mockShift.mockReturnValue({ data: { shift: null, payments: [], customerPayments: [] } });
    await render(<SummaryScreen />);

    expect(screen.getByTestId('resumen-total')).toHaveTextContent(/Sin\ turno\ abierto/);
  });
});
