import { fireEvent, render, screen } from '@testing-library/react-native';

import HealthScreen from '../../app/(tabs)/salud';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

const consoleRow = (n: number) => ({
  id: `c${n}`,
  name: `MAQ #${n}`,
  consoleType: 'ps4',
  status: 'disponible',
  usageMinutes: 60,
  createdAt: 0,
  updatedAt: 0,
  syncStatus: 'pendiente',
  controllers: [{ id: `m${n}`, status: 'operativo' }],
});

const mockEquipment = jest.fn();
jest.mock('../../src/hooks/useEquipment', () => ({ useEquipment: () => mockEquipment() }));
jest.mock('../../src/hooks/useMaintenance', () => ({ useMaintenanceStatus: () => [] }));

beforeEach(() => {
  jest.clearAllMocks();
  mockEquipment.mockReturnValue({
    data: Array.from({ length: 20 }, (_, i) => consoleRow(i + 1)),
    isPending: false,
    error: null,
  });
});

describe('Salud (HU-012)', () => {
  it('opens the detail of the touched machine', async () => {
    await render(<HealthScreen />);

    fireEvent.press(screen.getByTestId('salud-c2'));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/salud/[consoleId]',
      params: { consoleId: 'c2' },
    });
  });

  it('finds a machine by its number', async () => {
    await render(<HealthScreen />);

    await fireEvent.changeText(screen.getByTestId('buscar-salud'), '20');

    expect(screen.getByTestId('salud-c20')).toBeTruthy();
    expect(screen.queryByTestId('salud-c1')).toBeNull();
  });
});

// T22 (Fase 4): opening Salud was slow because every machine card (platform badge with two SVGs,
// four icons and a layout animation) was mounted at once. The list draws only the first cards.
describe('Salud speed (Fase 4)', () => {
  it('draws only the first machines when it opens', async () => {
    await render(<HealthScreen />);

    expect(screen.getByTestId('salud-c1')).toBeTruthy();
    expect(screen.queryByTestId('salud-c20')).toBeNull();
  });
});
