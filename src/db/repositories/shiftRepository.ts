import { and, asc, desc, eq, getTableColumns, isNotNull, or } from 'drizzle-orm';

import { db } from '../client';
import {
  consoles,
  type CustomerPayment,
  customerPayments,
  customers,
  type NewShift,
  payments,
  type Payment,
  sessions,
  type Shift,
  shifts,
} from '../schema';

export async function getOpenShift(): Promise<Shift | undefined> {
  return db.select().from(shifts).where(eq(shifts.status, 'abierto')).get();
}

export async function getShiftPayments(shiftId: string): Promise<Payment[]> {
  return db.select().from(payments).where(eq(payments.shiftId, shiftId)).all();
}

// Abonos de deudas que entraron en el turno (HU-011).
export async function getShiftCustomerPayments(shiftId: string): Promise<CustomerPayment[]> {
  return db.select().from(customerPayments).where(eq(customerPayments.shiftId, shiftId)).all();
}

// Cobros del turno que la auditoría debe revisar: modificados o de saldo pendiente (fiado).
export async function getAuditPayments(shiftId: string): Promise<Payment[]> {
  return db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.shiftId, shiftId),
        or(isNotNull(payments.modifiedAt), eq(payments.method, 'fiado')),
      ),
    )
    .all();
}

export type ShiftClosing = Required<
  Pick<
    NewShift,
    | 'cashCents'
    | 'digitalCents'
    | 'creditCents'
    | 'countedCashCents'
    | 'differenceCents'
    | 'balance'
  >
>;

// Cierra el turno abierto con el resultado del arqueo (HU-007). Lo cierra solo si sigue abierto.
export async function closeShift(
  shiftId: string,
  closing: ShiftClosing,
  now: number = Date.now(),
): Promise<Shift | undefined> {
  return db
    .update(shifts)
    .set({ ...closing, status: 'cerrado', closedAt: now })
    .where(and(eq(shifts.id, shiftId), eq(shifts.status, 'abierto')))
    .returning()
    .get();
}

// Turnos cerrados, del más reciente al más antiguo.
export async function getClosedShifts(limit = 30): Promise<Shift[]> {
  return db
    .select()
    .from(shifts)
    .where(eq(shifts.status, 'cerrado'))
    .orderBy(desc(shifts.closedAt))
    .limit(limit)
    .all();
}

export async function getShiftById(id: string): Promise<Shift | undefined> {
  return db.select().from(shifts).where(eq(shifts.id, id)).get();
}

// Cobros de un turno con la consola de la sesión, para ver el detalle del turno.
export async function getShiftSales(
  shiftId: string,
): Promise<(Payment & { consoleName: string })[]> {
  return db
    .select({ ...getTableColumns(payments), consoleName: consoles.name })
    .from(payments)
    .innerJoin(sessions, eq(payments.sessionId, sessions.id))
    .innerJoin(consoles, eq(sessions.consoleId, consoles.id))
    .where(eq(payments.shiftId, shiftId))
    .orderBy(asc(payments.createdAt))
    .all();
}

// Abonos de un turno con el nombre del cliente (HU-011).
export async function getShiftDebtPayments(
  shiftId: string,
): Promise<(CustomerPayment & { customerName: string })[]> {
  return db
    .select({ ...getTableColumns(customerPayments), customerName: customers.name })
    .from(customerPayments)
    .innerJoin(customers, eq(customerPayments.customerId, customers.id))
    .where(eq(customerPayments.shiftId, shiftId))
    .orderBy(asc(customerPayments.createdAt))
    .all();
}
