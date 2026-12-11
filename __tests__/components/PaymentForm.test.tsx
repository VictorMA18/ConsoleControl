import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { PaymentForm } from '../../src/components/PaymentForm';

jest.mock('../../src/services/customerService', () => ({ listCustomers: jest.fn(async () => []) }));
jest.mock('../../src/services/shiftService', () => ({ getShiftSummary: jest.fn() }));
jest.mock('../../src/services/settingsService', () => ({
  getSettings: jest.fn(
    async () => jest.requireActual('../../src/services/settings').DEFAULT_SETTINGS,
  ),
}));

let client: QueryClient;

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});

afterEach(() => client.clear());

async function renderForm(overrides: Partial<Parameters<typeof PaymentForm>[0]> = {}) {
  const onSubmit = jest.fn();
  await render(
    <QueryClientProvider client={client}>
      <PaymentForm
        totalCents={1000}
        isPending={false}
        error={null}
        onSubmit={onSubmit}
        {...overrides}
      />
    </QueryClientProvider>,
  );
  return onSubmit;
}

describe('PaymentForm (HU-006, RN-04)', () => {
  it('keeps the charge button disabled until a method is chosen', async () => {
    const onSubmit = await renderForm();

    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('charges the whole total with a single method', async () => {
    const onSubmit = await renderForm();

    await fireEvent.press(screen.getByTestId('metodo-efectivo'));
    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));

    expect(onSubmit).toHaveBeenCalledWith([{ method: 'efectivo', amountCents: 1000 }]);
  });

  it('lets a chosen method be unselected again', async () => {
    const onSubmit = await renderForm();

    await fireEvent.press(screen.getByTestId('metodo-yape'));
    await fireEvent.press(screen.getByTestId('metodo-yape'));
    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('completes the second amount with the remainder when splitting the payment', async () => {
    const onSubmit = await renderForm();

    await fireEvent.press(screen.getByTestId('metodo-efectivo'));
    await fireEvent.press(screen.getByTestId('metodo-yape'));
    await fireEvent.changeText(screen.getByTestId('monto-efectivo'), '4');

    expect(screen.getByTestId('monto-yape').props.value).toBe('6');

    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));

    expect(onSubmit).toHaveBeenCalledWith([
      { method: 'efectivo', amountCents: 400 },
      { method: 'yape', amountCents: 600 },
    ]);
  });

  it('clears the other amount when the first one already covers the total', async () => {
    await renderForm();

    await fireEvent.press(screen.getByTestId('metodo-efectivo'));
    await fireEvent.press(screen.getByTestId('metodo-plin'));
    await fireEvent.changeText(screen.getByTestId('monto-efectivo'), '12');

    expect(screen.getByTestId('monto-plin').props.value).toBe('');
  });

  it('explains why a split payment cannot be charged yet', async () => {
    const onSubmit = await renderForm();

    await fireEvent.press(screen.getByTestId('metodo-efectivo'));
    await fireEvent.press(screen.getByTestId('metodo-yape'));
    await fireEvent.changeText(screen.getByTestId('monto-yape'), '12');
    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByTestId('cobrar-y-liberar').props.accessibilityState?.disabled).toBe(true);
  });

  it('asks for the customer name before charging on credit', async () => {
    const onSubmit = await renderForm();

    await fireEvent.press(screen.getByTestId('metodo-fiado'));
    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));

    expect(onSubmit).not.toHaveBeenCalled();
    // The customer picker loads customers and settings; let it finish inside the test.
    await waitFor(() => expect(client.isFetching()).toBe(0));
  });

  it('shows the change calculator for cash payments', async () => {
    await renderForm();

    await fireEvent.press(screen.getByTestId('metodo-efectivo'));

    expect(screen.getByTestId('entregado')).toBeTruthy();
  });

  it('shows the error the screen passes in', async () => {
    await renderForm({ error: 'La sesión no está por cobrar' });

    expect(screen.getByText('La sesión no está por cobrar')).toBeTruthy();
  });

  it('disables the charge button while the payment is being saved', async () => {
    const onSubmit = await renderForm({ isPending: true });

    await fireEvent.press(screen.getByTestId('metodo-efectivo'));
    await fireEvent.press(screen.getByTestId('cobrar-y-liberar'));

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
