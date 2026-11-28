import type { RateBlock } from '../db/schema';
import type { ConsoleType } from '../db/schema/enums';
import { extraControllersCents, hourRateOf, proRatedCents, TOLERANCE_MINUTES } from './tariff';

// Liquidación de una sesión al finalizarla (HU-005). Es una función pura: recibe todo por
// parámetro, no abre la base y no cuenta nada en memoria. Los minutos jugados salen de
// fin − started_at (ADR 0003).
// Se cobra el tiempo jugado con el precio por hora, redondeado hacia arriba a S/ 0.10
// (proRatedCents), más el recargo fijo de los mandos extra (HU-013, L26). Mínimo un minuto.
// - Tiempo fijo (reglas de VN del 19/11/2026): si se corta antes, se cobra lo jugado; si se pasa
//   hasta 5 minutos (tolerancia), solo lo contratado; si se pasa más, todos los minutos jugados.
// - Tiempo libre (regla del cliente, 28/11/2026): los minutos jugados, sin bloques ni gracia.

export type SettlementInput = {
  consoleType: ConsoleType;
  controllerCount: number;
  // Duración contratada en milisegundos; nula en tiempo libre.
  durationMs: number | null;
  startedAt: number;
  endedAt: number;
  // Copia de las tarifas guardada en la sesión (RN-08).
  rates: readonly RateBlock[];
};

export type Settlement = {
  playedMinutes: number;
  // Nulo en tiempo libre.
  contractedMinutes: number | null;
  // Minutos que se cobran: los jugados, o los contratados dentro de la tolerancia.
  chargedMinutes: number;
  // Minutos jugados por encima de lo contratado (cero en tiempo libre).
  extraMinutes: number;
  controllerCount: number;
  // Parte del total por el tiempo contratado y los mandos extra (en tiempo libre, el total).
  baseCents: number;
  // Parte del total por el tiempo jugado de más. Cero en tiempo libre.
  penaltyCents: number;
  totalCents: number;
};

export function calculateSettlement(input: SettlementInput): Settlement {
  // Se redondea hacia arriba: un segundo más ya cuenta como minuto.
  const playedMinutes = Math.ceil(Math.max(0, input.endedAt - input.startedAt) / 60_000);
  const hour = hourRateOf(input.consoleType, input.rates);
  const hourCents = hour.priceCents;
  // Fijo por sesión, con el descuento de grupo: no depende de los minutos.
  const extrasCents = extraControllersCents(
    input.consoleType,
    input.controllerCount,
    hour.extraControllerCents,
  );
  // Mínimo un minuto: una sesión abierta y cerrada al instante no queda en cero por error.
  const played = Math.max(1, playedMinutes);

  if (input.durationMs === null) {
    const totalCents = proRatedCents(hourCents, played) + extrasCents;
    return {
      playedMinutes,
      contractedMinutes: null,
      chargedMinutes: played,
      extraMinutes: 0,
      controllerCount: input.controllerCount,
      baseCents: totalCents,
      penaltyCents: 0,
      totalCents,
    };
  }

  const contractedMinutes = input.durationMs / 60_000;
  // Dentro de la tolerancia el exceso no se cobra; pasada la tolerancia se cobra todo lo jugado.
  const withinTolerance =
    played > contractedMinutes && played <= contractedMinutes + TOLERANCE_MINUTES;
  const charged = withinTolerance ? contractedMinutes : played;
  const totalCents = proRatedCents(hourCents, charged) + extrasCents;
  // Lo que corresponde al tiempo contratado (con los mandos) y lo que se jugó de más, separados.
  const baseCents = proRatedCents(hourCents, Math.min(charged, contractedMinutes)) + extrasCents;
  return {
    playedMinutes,
    contractedMinutes,
    chargedMinutes: charged,
    extraMinutes: Math.max(0, charged - contractedMinutes),
    controllerCount: input.controllerCount,
    baseCents,
    penaltyCents: totalCents - baseCents,
    totalCents,
  };
}
