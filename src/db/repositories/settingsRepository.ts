import { and, eq } from 'drizzle-orm';
import { randomUUID } from 'expo-crypto';

import { db } from '../client';
import { type ConsoleType, rates, type SettingKey, settings } from '../schema';

export type SettingEntry = { key: SettingKey; value: number };

export type RatePrice = {
  consoleType: ConsoleType;
  blockMinutes: number;
  priceCents: number;
  extraControllerCents: number;
};

export async function getSettingEntries(): Promise<SettingEntry[]> {
  return db.select({ key: settings.key, value: settings.value }).from(settings).all();
}

// Guarda reglas y precios en una sola transacción (HU-013). Las sesiones abiertas no cambian:
// llevan su propia copia del tarifario (RN-08).
export async function saveSettingsAndRates(
  entries: readonly SettingEntry[],
  prices: readonly RatePrice[],
): Promise<void> {
  db.transaction((tx) => {
    for (const { key, value } of entries) {
      tx.insert(settings)
        .values({ id: randomUUID(), key, value })
        .onConflictDoUpdate({
          target: settings.key,
          set: { value, updatedAt: Date.now(), syncStatus: 'pendiente' },
        })
        .run();
    }
    for (const { consoleType, blockMinutes, priceCents, extraControllerCents } of prices) {
      tx.update(rates)
        .set({ priceCents, extraControllerCents })
        .where(and(eq(rates.consoleType, consoleType), eq(rates.blockMinutes, blockMinutes)))
        .run();
    }
  });
}
