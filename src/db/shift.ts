import { eq } from 'drizzle-orm';
import { randomUUID } from 'expo-crypto';

import type { db } from './client';
import { type Shift, shifts } from './schema';

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

// Turno al que entra un cobro o un abono: el abierto o, si no hay, uno nuevo (RN-05).
export function ensureOpenShift(tx: Transaction, now: number): Shift {
  return (
    tx.select().from(shifts).where(eq(shifts.status, 'abierto')).get() ??
    tx
      .insert(shifts)
      .values({
        id: randomUUID(),
        openedAt: now,
        status: 'abierto',
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get()
  );
}
