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

// Divide los minutos contratados en bloques con precio: primero 2 horas, luego 1 hora y el resto
// (15, 30 o 45). Por ejemplo, 105 = 60 + 45 y 135 = 120 + 15.
export function splitIntoPricedBlocks(minutes: number): number[] {
  const parts: number[] = [];
  let rest = minutes;
  while (rest >= 120) {
    parts.push(120);
    rest -= 120;
  }
  if (rest >= 60) {
    parts.push(60);
    rest -= 60;
  }
  if (rest > 0) {
    parts.push(rest);
  }
  return parts;
}

// 70 % del precio normal, redondeado hacia abajo a S/ 0.10, con aritmética entera.
export function discountedExtraCents(extraControllerCents: number): number {
  return Math.floor((extraControllerCents * 7) / 100) * 10;
}

export type CalculateRateInput = {
  consoleType: ConsoleType;
  controllerCount: number;
  // Tiempo contratado: 30, 60 o 120 y sus sumas por extensiones.
  minutes: number;
  rates: readonly RateBlock[];
};

export type RateCalculation = {
  blocks: number[];
  totalCents: number;
};

// calcularTarifa (TW-99). Precio de un tiempo contratado. Por cada bloque: precio de la consola +
// un recargo por cada mando desde el segundo (RN-01, TW-100), con descuento desde el 4.º en Switch
// y PS5.
export function calculateRate(input: CalculateRateInput): RateCalculation {
  const blocks = splitIntoPricedBlocks(input.minutes);
  const hasDiscount = DISCOUNTED_CONSOLE_TYPES.includes(input.consoleType);

  let totalCents = 0;
  for (const minutes of blocks) {
    const rate = input.rates.find((r) => r.blockMinutes === minutes);
    if (!rate) {
      throw new Error(`No hay tarifa de ${minutes} min para ${input.consoleType}`);
    }
    totalCents += rate.priceCents;
    for (let controller = 2; controller <= input.controllerCount; controller++) {
      totalCents +=
        hasDiscount && controller >= DISCOUNT_FROM_CONTROLLER
          ? discountedExtraCents(rate.extraControllerCents)
          : rate.extraControllerCents;
    }
  }

  return { blocks, totalCents };
}

// Cobro por tiempo jugado (regla de VN, 19/11/2026; también en tiempo libre desde el 28/11/2026):
// el precio de una hora con sus mandos, proporcional a los minutos jugados y redondeado hacia
// arriba a S/ 0.10, para que no queden céntimos sueltos (nada de S/ 4.35). Aritmética entera.
export function proRatedCents(hourCents: number, minutes: number): number {
  const exact = hourCents * Math.max(0, minutes);
  const tenths = 60 * 10;
  return Math.ceil(exact / tenths) * 10;
}
