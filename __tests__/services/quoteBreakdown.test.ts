import { CONSOLE_TYPES } from '../../src/db/schema/enums';
import { seedRates } from '../../src/db/seedData';
import { estimateTotalCents, quoteBreakdown } from '../../src/services/sessionQuote';

const ratesOf = (type: (typeof CONSOLE_TYPES)[number]) =>
  seedRates
    .filter((r) => r.consoleType === type)
    .map(({ blockMinutes, priceCents, extraControllerCents }) => ({
      blockMinutes,
      priceCents,
      extraControllerCents,
    }));

describe('desglose del total estimado', () => {
  it('PS5, 2 h, 6 mandos: 20.00 + 2 × 1.00 + 3 × 0.70 = S/ 24.10', () => {
    expect(quoteBreakdown('ps5', 'fijo_120', 6, ratesOf('ps5'))).toEqual({
      perMinuteCents: 17,
      baseCents: 2000,
      regular: { count: 2, unitCents: 100 },
      discounted: { count: 3, unitCents: 70 },
      totalCents: 2410,
    });
  });

  it('suma siempre lo mismo que el motor de tarifas', () => {
    for (const type of CONSOLE_TYPES) {
      for (const mode of ['fijo_30', 'fijo_60', 'fijo_120'] as const) {
        for (let controllers = 1; controllers <= 6; controllers++) {
          const rates = ratesOf(type);
          expect(quoteBreakdown(type, mode, controllers, rates)?.totalCents).toBe(
            estimateTotalCents(type, mode, controllers, rates),
          );
        }
      }
    }
  });

  it('en tiempo libre muestra el precio por minuto y los mandos, sin total', () => {
    expect(quoteBreakdown('ps4', 'libre', 2, ratesOf('ps4'))).toEqual({
      perMinuteCents: 12,
      baseCents: null,
      regular: { count: 1, unitCents: 100 },
      discounted: { count: 0, unitCents: 70 },
      totalCents: null,
    });
  });

  it('sin precio por hora no hay desglose', () => {
    expect(quoteBreakdown('ps4', 'fijo_30', 1, [])).toBeNull();
  });
});
