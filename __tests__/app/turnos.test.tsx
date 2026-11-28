import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import CashScreen from '../../app/(tabs)/caja';
import ShiftScreen from '../../app/turnos/[shiftId]';
import {
  getShiftDetail,
  getShiftOverview,
  listClosedShifts,
} from '../../src/services/shiftService';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn(), push: mockPush }),
  useLocalSearchParams: () => ({ shiftId: 'old' }),
}));
jest.mock('react-native-keyboard-controller', () => ({
  KeyboardAwareScrollView: jest.requireActual('react-native').ScrollView,
}));
jest.mock('../../src/services/shiftService', () => ({
  getShiftOverview: jest.fn(),
  listClosedShifts: jest.fn(),
  getShiftDetail: jest.fn(),
  closeCurrentShift: jest.fn(),
}));
jest.mock('../../src/services/settingsService', () => ({
  getSettings: jest.fn(
    async () => jest.requireActual('../../src/services/settings').DEFAULT_SETTINGS,
  ),
}));

const WHEN = 1_760_000_000_000;

const closed = {
  id: 'old',
  openedAt: WHEN,
  closedAt: WHEN + 3_600_000,
  status: 'cerrado',
  cashCents: 1000,
  digitalCents: 500,
  creditCents: 400,
  countedCashCents: 900,
  differenceCents: -100,
  balance: 'faltante',
};

const find = (testID: string) => screen.findByTestId(testID, undefined, { timeout: 4000 });

async function show(element: ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  await render(<QueryClientProvider client={client}>{element}</QueryClientProvider>);
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(listClosedShifts).mockResolvedValue([closed] as never);
});

describe('shift totals and closed shift detail', () => {
  it('leaves credit out of the totals and opens a closed shift', async () => {
    jest.mocked(getShiftOverview).mockResolvedValue({
      shift: { id: 'now', openedAt: WHEN },
      payments: [
        { id: 'a', sessionId: 's1', method: 'efectivo', amountCents: 700, modifiedAt: null },
        { id: 'b', sessionId: 's2', method: 'fiado', amountCents: 300, modifiedAt: null },
      ],
      customerPayments: [],
    } as never);
    await show(<CashScreen />);

    expect(await find('total-turno')).toHaveTextContent('S/ 7.00');
    expect(screen.getByTestId('total-fiado')).toHaveTextContent('S/ 3.00');
    await fireEvent.press(await find('turno-old'));

    expect(screen.getByText('S/ 15.00')).toBeTruthy();
    expect(mockPush).toHaveBeenCalledWith('/turnos/old');
  });

  it('shows the summary, charges and debt payments of a closed shift', async () => {
    jest.mocked(getShiftDetail).mockResolvedValue({
      shift: closed,
      payments: [
        {
          id: 'a',
          method: 'fiado',
          amountCents: 400,
          customerName: 'Ana',
          consoleName: 'MAQ #3',
          createdAt: WHEN,
        },
      ],
      customerPayments: [
        { id: 'p', method: 'yape', amountCents: 250, customerName: 'Juan', createdAt: WHEN },
      ],
    } as never);
    await show(<ShiftScreen />);

    expect(await find('turno-total')).toHaveTextContent('S/ 15.00');
    expect(screen.getByTestId('turno-fiado')).toHaveTextContent('S/ 4.00');
    expect(screen.getByTestId('turno-contado')).toHaveTextContent('S/ 9.00');
    expect(screen.getByTestId('turno-diferencia')).toHaveTextContent('-S/ 1.00');
    expect(screen.getByText(/MAQ #3 · Fiado · Ana/)).toBeTruthy();
    expect(screen.getByText(/Juan · Yape/)).toBeTruthy();
  });
});
