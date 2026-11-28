import { z } from 'zod';

import {
  closeShift,
  getAuditPayments,
  getClosedShifts,
  getOpenShift,
  getShiftById,
  getShiftDebtPayments,
  getShiftSales,
  getShiftCustomerPayments,
  getShiftPayments,
} from '../db/repositories/shiftRepository';
import type { CustomerPayment, Payment, Shift } from '../db/schema';
import { type Balance, calculateBalance } from './balance';
import { getSettings } from './settingsService';

// Turno actual con sus cobros y abonos, para mostrar la caja del día y calcular el balance.
export type ShiftOverview = {
  shift: Shift | null;
  payments: Payment[];
  customerPayments: CustomerPayment[];
};

export async function getShiftOverview(): Promise<ShiftOverview> {
  const shift = (await getOpenShift()) ?? null;
  return {
    shift,
    payments: shift ? await getShiftPayments(shift.id) : [],
    customerPayments: shift ? await getShiftCustomerPayments(shift.id) : [],
  };
}

export async function listClosedShifts(): Promise<Shift[]> {
  return getClosedShifts();
}

export type ShiftDetail = {
  shift: Shift;
  payments: Awaited<ReturnType<typeof getShiftSales>>;
  customerPayments: Awaited<ReturnType<typeof getShiftDebtPayments>>;
};

// Un turno con sus cobros y abonos, para consultarlo después del cierre (HU-007).
export async function getShiftDetail(id: string): Promise<ShiftDetail | null> {
  const shift = await getShiftById(id);
  return shift
    ? {
        shift,
        payments: await getShiftSales(id),
        customerPayments: await getShiftDebtPayments(id),
      }
    : null;
}

const countedSchema = z.number().int().min(0);

export type CloseShiftResult =
  | { ok: true; shift: Shift; balance: Balance; audit: Payment[] }
  | { ok: false; reason: 'datos_invalidos' | 'sin_turno_abierto'; message: string };

// Cierra el turno y concilia la caja (HU-007, CU-003): compara el efectivo contado con lo
// registrado, guarda el resumen y deja los registros del turno en solo lectura (RN-05).
export async function closeCurrentShift(
  countedCashCents: number,
  now: number = Date.now(),
): Promise<CloseShiftResult> {
  if (!countedSchema.safeParse(countedCashCents).success) {
    return { ok: false, reason: 'datos_invalidos', message: 'El efectivo contado no es válido' };
  }
  const shift = await getOpenShift();
  if (!shift) {
    return { ok: false, reason: 'sin_turno_abierto', message: 'No hay un turno abierto' };
  }

  const { auditThresholdCents } = await getSettings();
  // HU-011: los abonos de deudas son ingresos del turno por su método.
  const balance = calculateBalance(
    [...(await getShiftPayments(shift.id)), ...(await getShiftCustomerPayments(shift.id))],
    countedCashCents,
    auditThresholdCents,
  );
  const closed = await closeShift(
    shift.id,
    {
      cashCents: balance.cashCents,
      digitalCents: balance.digitalCents,
      creditCents: balance.creditCents,
      countedCashCents,
      differenceCents: balance.differenceCents,
      balance: balance.status,
    },
    now,
  );
  if (!closed) {
    return { ok: false, reason: 'sin_turno_abierto', message: 'El turno ya estaba cerrado' };
  }
  return {
    ok: true,
    shift: closed,
    balance,
    audit: balance.needsAudit ? await getAuditPayments(shift.id) : [],
  };
}
