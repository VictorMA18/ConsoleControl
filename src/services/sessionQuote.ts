import type { RateBlock } from '../db/schema';
import type { ConsoleType, SessionMode } from '../db/schema/enums';
import {
  calculateRate,
  DISCOUNT_FROM_CONTROLLER,
  DISCOUNTED_CONSOLE_TYPES,
  discountedExtraCents,
  perMinuteCents,
  proRatedCents,
} from './tariff';

// Cálculos de una sesión que no tocan la base, para usarlos desde la interfaz sin abrir SQLite.

export const MODE_DURATION_MS: Record<SessionMode, number | null> = {
  fijo_30: 30 * 60 * 1000,
  fijo_60: 60 * 60 * 1000,
  fijo_120: 120 * 60 * 1000,
  libre: null,
};

// Monto estimado al abrir la sesión con el motor de tarifas (HU-003): en tiempo fijo, el precio
// del tiempo contratado con sus mandos. En tiempo libre se calcula al cerrar. El diálogo de sesión
// lo muestra en vivo (T14) y startSession lo guarda en la sesión.
export function estimateTotalCents(
  consoleType: ConsoleType,
  mode: SessionMode,
  controllerCount: number,
  rates: RateBlock[],
): number {
  const durationMs = MODE_DURATION_MS[mode];
  if (durationMs === null) {
    return 0;
  }
  return calculateRate({
    consoleType,
    controllerCount,
    minutes: durationMs / 60_000,
    rates,
  }).totalCents;
}

export type QuoteBreakdown = {
  // Precio aproximado de un minuto (hora ÷ 60), solo para mostrar (L26).
  perMinuteCents: number;
  // Precio del tiempo contratado con 1 mando; nulo en tiempo libre.
  baseCents: number | null;
  // Mandos desde el 2.º con el recargo fijo normal.
  regular: { count: number; unitCents: number };
  // Mandos desde el 4.º con 30 % de descuento (solo PS5 y Switch); count 0 si no aplica.
  discounted: { count: number; unitCents: number };
  // Nulo en tiempo libre: se calcula al cerrar.
  totalCents: number | null;
};

// Desglose del total estimado, para que quien atiende vea de dónde sale el monto: el tiempo sale
// del precio por hora y cada mando desde el 2.º suma un recargo fijo (RN-01, HU-013) con el
// descuento de grupo. En tiempo libre solo hay precio por minuto y recargos. Nulo sin precio por
// hora.
export function quoteBreakdown(
  consoleType: ConsoleType,
  mode: SessionMode,
  controllerCount: number,
  rates: readonly RateBlock[],
): QuoteBreakdown | null {
  const hour = rates.find((r) => r.blockMinutes === 60);
  if (!hour) {
    return null;
  }
  const durationMs = MODE_DURATION_MS[mode];
  const extras = Math.max(0, controllerCount - 1);
  const hasDiscount = DISCOUNTED_CONSOLE_TYPES.includes(consoleType);
  const discountedCount = hasDiscount
    ? Math.max(0, controllerCount - DISCOUNT_FROM_CONTROLLER + 1)
    : 0;
  const regular = { count: extras - discountedCount, unitCents: hour.extraControllerCents };
  const discounted = {
    count: discountedCount,
    unitCents: discountedExtraCents(hour.extraControllerCents),
  };
  const baseCents =
    durationMs === null ? null : proRatedCents(hour.priceCents, durationMs / 60_000);
  return {
    perMinuteCents: perMinuteCents(hour.priceCents),
    baseCents,
    regular,
    discounted,
    totalCents:
      baseCents === null
        ? null
        : baseCents + regular.count * regular.unitCents + discounted.count * discounted.unitCents,
  };
}
