import {
  type CustomerAccount,
  getCustomerAccount,
  getCustomerAccounts,
  insertCustomerPayment,
} from '../db/repositories/customerRepository';
import { debtPaymentSchema } from '../schemas/customer';
import { getCustomerBalance } from './credit';

export type CustomerWithBalance = CustomerAccount & { balanceCents: number };

const withBalance = (account: CustomerAccount): CustomerWithBalance => ({
  ...account,
  balanceCents: getCustomerBalance(account.debts, account.payments),
});

// Clientes con su saldo, primero los que más deben (HU-011).
export async function listCustomers(): Promise<CustomerWithBalance[]> {
  return (await getCustomerAccounts())
    .map(withBalance)
    .sort((a, b) => b.balanceCents - a.balanceCents);
}

export async function getCustomerDetail(id: string): Promise<CustomerWithBalance | null> {
  const account = await getCustomerAccount(id);
  return account ? withBalance(account) : null;
}

export type DebtPaymentResult =
  { ok: true; balanceCents: number } | { ok: false; reason: 'datos_invalidos'; message: string };

// Abono parcial o total de una deuda, por su método (HU-011).
export async function registerDebtPayment(rawInput: unknown): Promise<DebtPaymentResult> {
  const invalid = (message: string) => ({ ok: false, reason: 'datos_invalidos', message }) as const;
  const parsed = debtPaymentSchema.safeParse(rawInput);
  if (!parsed.success) {
    return invalid(parsed.error.issues[0]?.message ?? 'El abono no es válido');
  }
  const balanceCents = await insertCustomerPayment(parsed.data);
  return balanceCents === undefined
    ? invalid('El abono no puede superar el saldo')
    : { ok: true, balanceCents };
}
