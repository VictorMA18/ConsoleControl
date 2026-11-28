import { and, asc, desc, eq, isNotNull, isNull } from 'drizzle-orm';
import { randomUUID } from 'expo-crypto';

import { applyPayment, getCustomerBalance } from '../../services/credit';
import { normalizeText } from '../../utils/normalizeText';
import { db } from '../client';
import {
  type Customer,
  type CustomerPayment,
  customerPayments,
  customers,
  type DebtPaymentMethod,
  type Payment,
  payments,
} from '../schema';
import { ensureOpenShift, type Transaction } from '../shift';

// El cliente con ese nombre sin distinguir mayúsculas ni tildes; si no existe, lo crea.
export function findOrCreateCustomer(tx: Transaction, name: string, now: number): Customer {
  const searchName = normalizeText(name);
  return (
    tx.select().from(customers).where(eq(customers.searchName, searchName)).get() ??
    tx
      .insert(customers)
      .values({ id: randomUUID(), name: name.trim(), searchName, createdAt: now, updatedAt: now })
      .returning()
      .get()
  );
}

export type CustomerAccount = Customer & { debts: Payment[]; payments: CustomerPayment[] };

function debtsOf(customerId: string) {
  return and(eq(payments.customerId, customerId), eq(payments.method, 'fiado'));
}

function accountOf(customer: Customer): CustomerAccount {
  return {
    ...customer,
    debts: db
      .select()
      .from(payments)
      .where(debtsOf(customer.id))
      .orderBy(desc(payments.createdAt))
      .all(),
    payments: db
      .select()
      .from(customerPayments)
      .where(eq(customerPayments.customerId, customer.id))
      .orderBy(desc(customerPayments.createdAt))
      .all(),
  };
}

export async function getCustomerAccounts(): Promise<CustomerAccount[]> {
  return db.select().from(customers).orderBy(asc(customers.searchName)).all().map(accountOf);
}

export async function getCustomerAccount(id: string): Promise<CustomerAccount | undefined> {
  const customer = db.select().from(customers).where(eq(customers.id, id)).get();
  return customer && accountOf(customer);
}

export async function getCustomerAccountByName(name: string): Promise<CustomerAccount | undefined> {
  const customer = db
    .select()
    .from(customers)
    .where(eq(customers.searchName, normalizeText(name)))
    .get();
  return customer && accountOf(customer);
}

// Registra un abono en el turno abierto, sin pasar del saldo. El saldo se lee dentro de la
// transacción. Devuelve el saldo que queda o undefined si el monto no se acepta.
export async function insertCustomerPayment(
  input: { customerId: string; method: DebtPaymentMethod; amountCents: number },
  now: number = Date.now(),
): Promise<number | undefined> {
  return db.transaction((tx) => {
    const debts = tx.select().from(payments).where(debtsOf(input.customerId)).all();
    const paid = tx
      .select()
      .from(customerPayments)
      .where(eq(customerPayments.customerId, input.customerId))
      .all();
    const result = applyPayment(getCustomerBalance(debts, paid), input.amountCents);
    if (!result.ok) {
      return undefined;
    }
    const shift = ensureOpenShift(tx, now);
    tx.insert(customerPayments)
      .values({ id: randomUUID(), ...input, shiftId: shift.id, createdAt: now, updatedAt: now })
      .run();
    return result.balanceCents;
  });
}

// Vincula con su cliente los fiados anteriores a HU-011 que solo guardaron el nombre. No cambia
// montos ni marca el cobro como modificado; se puede repetir sin efecto.
export function linkUnassignedCredit(database: typeof db, now: number = Date.now()): void {
  database.transaction((tx) => {
    const pending = tx
      .select()
      .from(payments)
      .where(
        and(
          eq(payments.method, 'fiado'),
          isNull(payments.customerId),
          isNotNull(payments.customerName),
        ),
      )
      .all();
    for (const payment of pending) {
      const name = payment.customerName ?? '';
      if (!normalizeText(name)) {
        continue;
      }
      const customer = findOrCreateCustomer(tx, name, now);
      tx.update(payments).set({ customerId: customer.id }).where(eq(payments.id, payment.id)).run();
    }
  });
}
