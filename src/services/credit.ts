// Cuentas por cobrar (HU-011). Funciones puras en céntimos enteros.

type Amount = { amountCents: number };

const sum = (items: readonly Amount[]) => items.reduce((total, i) => total + i.amountCents, 0);

// El saldo no se guarda: es lo fiado menos lo abonado.
export function getCustomerBalance(debts: readonly Amount[], payments: readonly Amount[]): number {
  return sum(debts) - sum(payments);
}

// Un abono parcial o total, nunca por encima del saldo.
export function applyPayment(
  balanceCents: number,
  amountCents: number,
): { ok: true; balanceCents: number } | { ok: false } {
  if (!Number.isInteger(amountCents) || amountCents <= 0 || amountCents > balanceCents) {
    return { ok: false };
  }
  return { ok: true, balanceCents: balanceCents - amountCents };
}

// RN-07: no se fía si el saldo más el nuevo fiado pasa del límite.
export function canTakeCredit(
  balanceCents: number,
  newAmountCents: number,
  creditLimitCents: number,
): boolean {
  return balanceCents + newAmountCents <= creditLimitCents;
}
