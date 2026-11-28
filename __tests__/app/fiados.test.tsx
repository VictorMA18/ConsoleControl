import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import CashScreen from '../../app/(tabs)/caja';
import CustomerScreen from '../../app/clientes/[customerId]';
import CustomersScreen from '../../app/clientes';
import { PaymentForm } from '../../src/components/PaymentForm';
import {
  getCustomerDetail,
  listCustomers,
  registerDebtPayment,
} from '../../src/services/customerService';
import { getShiftOverview } from '../../src/services/shiftService';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn(), push: mockPush }),
  useLocalSearchParams: () => ({ customerId: 'juan' }),
}));
jest.mock('react-native-keyboard-controller', () => ({
  KeyboardAwareScrollView: jest.requireActual('react-native').ScrollView,
}));
jest.mock('../../src/services/customerService', () => ({
  listCustomers: jest.fn(),
  getCustomerDetail: jest.fn(),
  registerDebtPayment: jest.fn(),
}));
jest.mock('../../src/services/shiftService', () => ({
  getShiftOverview: jest.fn(),
  listClosedShifts: jest.fn(async () => []),
  closeCurrentShift: jest.fn(),
}));
jest.mock('../../src/services/settingsService', () => ({
  getSettings: jest.fn(
    async () => jest.requireActual('../../src/services/settings').DEFAULT_SETTINGS,
  ),
}));

const WHEN = 1_760_000_000_000;

const juan = {
  id: 'juan',
  name: 'Juan',
  balanceCents: 300,
  debts: [{ id: 'd1', amountCents: 400, createdAt: WHEN }],
  payments: [{ id: 'p1', method: 'yape', amountCents: 100, createdAt: WHEN }],
};

const find = (testID: string) => screen.findByTestId(testID, undefined, { timeout: 4000 });

let client: QueryClient;

async function show(element: ReactElement) {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { gcTime: 0 } },
  });
  await render(<QueryClientProvider client={client}>{element}</QueryClientProvider>);
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(listCustomers).mockResolvedValue([juan] as never);
  jest.mocked(getCustomerDetail).mockResolvedValue(juan as never);
  jest.mocked(registerDebtPayment).mockResolvedValue({ ok: true, balanceCents: 100 });
});

describe('accounts receivable screens (HU-011)', () => {
  it('lists the customers with their balance and opens one', async () => {
    await show(<CustomersScreen />);

    await fireEvent.press(await find('cliente-juan'));

    expect(screen.getByText('S/ 3.00')).toBeTruthy();
    expect(mockPush).toHaveBeenCalledWith('/clientes/juan');
  });

  it('registers a partial payment with its method', async () => {
    await show(<CustomerScreen />);

    await fireEvent.changeText(await find('monto-abono'), '2');
    await fireEvent.press(screen.getByTestId('abono-yape'));
    await fireEvent.press(screen.getByTestId('registrar-abono'));

    await waitFor(() =>
      expect(registerDebtPayment).toHaveBeenCalledWith(
        { customerId: 'juan', method: 'yape', amountCents: 200 },
        expect.anything(),
      ),
    );
  });

  it('does not allow a payment above the balance', async () => {
    await show(<CustomerScreen />);

    await fireEvent.changeText(await find('monto-abono'), '3.01');
    await fireEvent.press(screen.getByTestId('abono-efectivo'));

    expect(screen.getByTestId('registrar-abono')).toBeDisabled();
    expect(screen.getByText('El abono no puede superar el saldo')).toBeTruthy();
  });

  it('chooses an existing customer when charging on credit and warns about the limit', async () => {
    const onSubmit = jest.fn();
    await show(<PaymentForm totalCents={250} isPending={false} error={null} onSubmit={onSubmit} />);

    await fireEvent.press(screen.getByTestId('metodo-fiado'));
    expect(screen.getByTestId('cobrar-y-liberar')).toBeDisabled();
    await fireEvent.press(await find('elegir-cliente-juan'));

    expect(screen.getByText('Supera el límite de crédito de S/ 5.00')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));
    expect(onSubmit).toHaveBeenCalledWith([
      { method: 'fiado', amountCents: 250, customerName: 'Juan' },
    ]);
  });

  it('counts debt payments in the cash of the shift and links to the customers', async () => {
    jest.mocked(getShiftOverview).mockResolvedValue({
      shift: { id: 'shift', openedAt: WHEN },
      payments: [],
      customerPayments: [{ id: 'p1', method: 'efectivo', amountCents: 150 }],
    } as never);
    await show(<CashScreen />);

    expect(await find('total-efectivo')).toHaveTextContent('S/ 1.50');
    await fireEvent.press(screen.getByTestId('ver-fiados'));
    expect(mockPush).toHaveBeenCalledWith('/clientes');
  });
});
