import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';

import CashScreen from '../../app/(tabs)/caja';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('../../src/services/shiftService', () => ({
  getShiftOverview: jest.fn(async () => ({
    shift: { id: 'shift', openedAt: 1_760_000_000_000 },
    payments: [
      {
        id: 'cash',
        sessionId: 's1',
        method: 'efectivo',
        amountCents: 1000,
        modifiedAt: null,
        paidAt: 1_760_000_000_000,
        customerName: null,
      },
      {
        id: 'credit',
        sessionId: 's2',
        method: 'fiado',
        amountCents: 400,
        modifiedAt: null,
        paidAt: 1_760_000_000_000,
        customerName: 'Ana',
      },
    ],
  })),
  listClosedShifts: jest.fn(async () => []),
  closeCurrentShift: jest.fn(),
}));
jest.mock('../../src/services/settingsService', () => ({
  getSettings: jest.fn(async () => ({
    ...jest.requireActual('../../src/services/settings').DEFAULT_SETTINGS,
    auditThresholdCents: 500,
  })),
}));

describe('cash screen with a configured audit threshold (HU-013)', () => {
  it('asks to review only above the saved amount and names it', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    await render(
      <QueryClientProvider client={client}>
        <CashScreen />
      </QueryClientProvider>,
    );
    const counted = await screen.findByTestId('efectivo-contado', undefined, { timeout: 4000 });

    // S/ 4.00 over the expected cash: under the saved S/ 5.00.
    await fireEvent.changeText(counted, '14');
    expect(screen.queryByText('Cobros a revisar')).toBeNull();

    await fireEvent.changeText(counted, '16');
    expect(await screen.findByText(/La diferencia supera S\/ 5\.00/)).toBeTruthy();
  });
});
