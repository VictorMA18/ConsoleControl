import type { RateBlock } from '../../src/db/schema';
import { seedRates } from '../../src/db/seedData';
import { calculateSettlement, type SettlementInput } from '../../src/services/settlement';

// Tarifas de la propia prueba, no las del seed: las cuentas no dependen de datos que cambien.
// Precios en céntimos: 15 min S/ 2.00, 30 min S/ 3.50, 45 min S/ 5.00, 60 min S/ 6.00, 120 min S/ 10.00;
// cada mando extra suma S/ 1.00 fijo por sesión (HU-013, L26). Solo cuenta la fila de la hora.
const RATES: RateBlock[] = [
  [15, 200],
  [30, 350],
  [45, 500],
  [60, 600],
  [120, 1000],
].map(([blockMinutes, priceCents]) => ({
  id: String(blockMinutes),
  consoleType: 'ps4',
  blockMinutes,
  priceCents,
  extraControllerCents: 100,
})) as unknown as RateBlock[];

const MINUTE = 60_000;
const START = 1_760_000_000_000;

function settle(overrides: Partial<SettlementInput> & { playedMs: number }) {
  const { playedMs, ...rest } = overrides;
  return calculateSettlement({
    consoleType: 'ps4',
    controllerCount: 1,
    durationMs: 60 * MINUTE,
    startedAt: START,
    endedAt: START + playedMs,
    rates: RATES,
    ...rest,
  });
}

describe('calculateSettlement (HU-005) · tiempo fijo cobrado por tiempo jugado', () => {
  // Precio por hora con 1 mando: S/ 6.00. Regla de VN: hora × minutos jugados ÷ 60, redondeado
  // hacia arriba a S/ 0.10.
  it('si se corta antes, cobra solo lo jugado', () => {
    const result = settle({ playedMs: 20 * MINUTE });
    expect(result).toMatchObject({ playedMinutes: 20, chargedMinutes: 20, extraMinutes: 0 });
    expect(result.totalCents).toBe(200);
    expect(result.penaltyCents).toBe(0);
  });

  it('redondea hacia arriba a S/ 0.10, sin céntimos sueltos', () => {
    // 6.00 × 37 ÷ 60 = 3.70; un mando extra suma S/ 1.00 fijo: S/ 4.70.
    const result = settle({ controllerCount: 2, playedMs: 37 * MINUTE });
    expect(result.totalCents).toBe(470);
    expect(result.totalCents % 10).toBe(0);
  });

  it('el recargo por mando extra es fijo: no crece con los minutos (L26)', () => {
    // 3 mandos: S/ 2.00 de recargo con 20 min y con 1 h.
    expect(settle({ controllerCount: 3, playedMs: 20 * MINUTE }).totalCents).toBe(200 + 200);
    expect(settle({ controllerCount: 3, playedMs: 60 * MINUTE }).totalCents).toBe(600 + 200);
  });

  it('el recargo va en la parte contratada; la penalidad es solo el tiempo de más', () => {
    // 2 mandos, 1 h contratada y 68 min jugados: 6.80 + 1.00.
    const result = settle({ controllerCount: 2, playedMs: 68 * MINUTE });
    expect(result.baseCents).toBe(700);
    expect(result.penaltyCents).toBe(80);
    expect(result.totalCents).toBe(780);
  });

  it('un segundo más ya cuenta como minuto', () => {
    expect(settle({ playedMs: 30 * MINUTE + 1000 }).playedMinutes).toBe(31);
  });

  it.each([63, 65])(
    'con %i min (dentro de la tolerancia de 5) cobra solo lo contratado',
    (minutes) => {
      const result = settle({ playedMs: minutes * MINUTE });
      expect(result.extraMinutes).toBe(0);
      expect(result.penaltyCents).toBe(0);
      expect(result.totalCents).toBe(600);
    },
  );

  it('pasada la tolerancia cobra todos los minutos jugados a la misma tarifa', () => {
    // 1 h contratada y 1 h 8 min jugados: se cobran los 68 min (6.00 × 68 ÷ 60 = S/ 6.80).
    const result = settle({ playedMs: 68 * MINUTE });
    expect(result.extraMinutes).toBe(8);
    expect(result.baseCents).toBe(600);
    expect(result.penaltyCents).toBe(80);
    expect(result.totalCents).toBe(680);
  });
});

// Cambio de regla pedido por el cliente (28/11/2026): sin bloques ni gracia, se cobra por minuto.
describe('calculateSettlement (HU-005) · tiempo libre cobrado por minuto', () => {
  it('cobra los minutos jugados, sin bloques ni penalidad', () => {
    // 6.00 × 40 ÷ 60 = S/ 4.00.
    const result = settle({ durationMs: null, playedMs: 40 * MINUTE });
    expect(result).toMatchObject({
      playedMinutes: 40,
      contractedMinutes: null,
      chargedMinutes: 40,
      extraMinutes: 0,
      baseCents: 400,
      penaltyCents: 0,
      totalCents: 400,
    });
  });

  it.each([
    [17, 290],
    [20, 340],
    [47, 790],
  ])('PS5 con 1 mando: %i min cuestan %i céntimos', (minutes, cents) => {
    const rates = seedRates.filter((rate) => rate.consoleType === 'ps5');
    const result = settle({
      consoleType: 'ps5',
      durationMs: null,
      playedMs: minutes * MINUTE,
      rates,
    });
    expect(result.chargedMinutes).toBe(minutes);
    expect(result.totalCents).toBe(cents);
  });

  it('suma el recargo fijo por mando con el descuento de grupo', () => {
    // Switch, 5 mandos, 30 min: 8.00 × 30 ÷ 60 = 4.00, + 2 × 1.00 + 2 × 0.70 = S/ 7.40.
    const rates = seedRates.filter((rate) => rate.consoleType === 'switch');
    const result = settle({
      consoleType: 'switch',
      controllerCount: 5,
      durationMs: null,
      playedMs: 30 * MINUTE,
      rates,
    });
    expect(result.totalCents).toBe(740);
  });

  it('cobra como mínimo un minuto', () => {
    const result = settle({ durationMs: null, playedMs: 0 });
    expect(result.chargedMinutes).toBe(1);
    expect(result.totalCents).toBe(10);
  });
});
