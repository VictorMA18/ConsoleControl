import type { ConsoleType } from '../db/schema/enums';
import type { RateBlock } from '../db/schema/rates';

// Motor de tarificación (HU-003, T13). Reglas del documento de T12 «Tarifas base y regla de
// recargo por mando adicional». Todos los montos son céntimos enteros: S/ 3.50 = 350 (TW-101).

export type { RateBlock };

// Tiempo fijo: minutos de tolerancia después de cumplirse lo contratado antes de cobrar el exceso
// (regla de VN, 19/11/2026).
export const TOLERANCE_MINUTES = 5;
// Descuento del 30 % en el mando adicional desde el 4.º mando, solo en estas consolas.
export const DISCOUNT_FROM_CONTROLLER = 4;
export const DISCOUNTED_CONSOLE_TYPES: readonly ConsoleType[] = ['switch', 'ps5'];

// 70 % del precio normal, redondeado hacia abajo a S/ 0.10, con aritmética entera.
export function discountedExtraCents(extraControllerCents: number): number {
  return Math.floor((extraControllerCents * 7) / 100) * 10;
}

// Recargo por los mandos extra (RN-01): un monto fijo por cada mando desde el segundo, una sola vez
// por sesión, sin importar el tiempo (HU-013, L26), con el descuento desde el 4.º en Switch y PS5.
export function extraControllersCents(
  consoleType: ConsoleType,
  controllerCount: number,
  extraControllerCents: number,
): number {
  const hasDiscount = DISCOUNTED_CONSOLE_TYPES.includes(consoleType);
  let cents = 0;
  for (let controller = 2; controller <= controllerCount; controller++) {
    cents +=
      hasDiscount && controller >= DISCOUNT_FROM_CONTROLLER
        ? discountedExtraCents(extraControllerCents)
        : extraControllerCents;
  }
  return cents;
}

// Fila de la hora del tarifario: su precio y el recargo por mando son lo único que cuenta desde
// HU-013 (L24). Las filas de 15, 30, 45 y 120 minutos quedan en la tabla sin uso.
export function hourRateOf(consoleType: ConsoleType, rates: readonly RateBlock[]): RateBlock {
  const hour = rates.find((rate) => rate.blockMinutes === 60);
  if (!hour) {
    throw new Error(`No hay precio por hora para ${consoleType}`);
  }
  return hour;
}

export type CalculateRateInput = {
  consoleType: ConsoleType;
  controllerCount: number;
  // Minutos a cobrar: los contratados (30, 60, 120 y sus sumas por extensiones) o los jugados.
  minutes: number;
  rates: readonly RateBlock[];
};

export type RateCalculation = {
  // Precio por hora × minutos ÷ 60, redondeado hacia arriba a S/ 0.10.
  timeCents: number;
  // Recargo fijo de los mandos extra.
  extrasCents: number;
  totalCents: number;
};

// calcularTarifa (TW-99), regla de HU-013 (L24-L27): el tiempo sale del precio por hora y los
// mandos extra suman un recargo fijo por sesión.
export function calculateRate(input: CalculateRateInput): RateCalculation {
  const hour = hourRateOf(input.consoleType, input.rates);
  const timeCents = proRatedCents(hour.priceCents, input.minutes);
  const extrasCents = extraControllersCents(
    input.consoleType,
    input.controllerCount,
    hour.extraControllerCents,
  );
  return { timeCents, extrasCents, totalCents: timeCents + extrasCents };
}

// Precio aproximado de un minuto, para mostrarlo en «Nueva sesión» (L26). No se cobra así: el
// redondeo a S/ 0.10 es sobre el total.
export function perMinuteCents(hourCents: number): number {
  return Math.round(hourCents / 60);
}

// Cobro por tiempo jugado (regla de VN, 19/11/2026; también en tiempo libre desde el 28/11/2026):
// el precio de una hora con sus mandos, proporcional a los minutos jugados y redondeado hacia
// arriba a S/ 0.10, para que no queden céntimos sueltos (nada de S/ 4.35). Aritmética entera.
export function proRatedCents(hourCents: number, minutes: number): number {
  const exact = hourCents * Math.max(0, minutes);
  const tenths = 60 * 10;
  return Math.ceil(exact / tenths) * 10;
}
