import type { ConsoleType } from '../../src/db/schema/enums';
import { seedRates } from '../../src/db/seedData';
import {
  calculateRate,
  discountedExtraCents,
  extraControllersCents,
  perMinuteCents,
  type RateBlock,
  proRatedCents,
} from '../../src/services/tariff';

// Tarifario de cada consola desde los datos iniciales. Desde HU-013 (L24-L27) solo cuenta la fila
// de la hora: su precio y el recargo fijo por mando extra (S/ 1.00 en todas las consolas).
function ratesOf(consoleType: ConsoleType): RateBlock[] {
  return seedRates
    .filter((r) => r.consoleType === consoleType)
    .map(({ blockMinutes, priceCents, extraControllerCents }) => ({
      blockMinutes,
      priceCents,
      extraControllerCents,
    }));
}

const rate = (consoleType: ConsoleType, controllerCount: number, minutes: number) =>
  calculateRate({ consoleType, controllerCount, minutes, rates: ratesOf(consoleType) });

describe('discountedExtraCents · 70 % redondeado hacia abajo a S/ 0.10', () => {
  it.each([
    [50, 30],
    [80, 50],
    [100, 70],
    [150, 100],
    [250, 170],
    [450, 310],
  ])('%i céntimos con descuento = %i', (normal, discounted) => {
    expect(discountedExtraCents(normal)).toBe(discounted);
  });
});

// L24: «hay un cobro por hora apartir de eso va a salir para 30 minutos, 1 hora, 2 horas».
describe('calculateRate · el precio del tiempo sale de la hora (HU-013, L24)', () => {
  it.each([
    ['ps5', 30, 500],
    ['ps5', 60, 1000],
    // «dice 19 cuando debe ser 20».
    ['ps5', 120, 2000],
    ['ps4', 120, 1400],
    ['switch', 120, 1600],
    ['ps3', 120, 1000],
    ['ps4', 150, 1750],
  ] as const)('%s, %i min con 1 mando → %i céntimos', (consoleType, minutes, total) => {
    expect(rate(consoleType, 1, minutes)).toEqual({
      timeCents: total,
      extrasCents: 0,
      totalCents: total,
    });
  });

  it('redondea hacia arriba a S/ 0.10 sobre el total del tiempo: PS5 2 min = 0.34 → S/ 0.40', () => {
    expect(rate('ps5', 1, 2).totalCents).toBe(40);
  });

  it('falla si falta el precio por hora', () => {
    expect(() =>
      calculateRate({ consoleType: 'ps4', controllerCount: 1, minutes: 30, rates: [] }),
    ).toThrow('No hay precio por hora para ps4');
  });
});

// L26: «es fijo sin importar la hora»; L27: «ve con S/ 1.00 para todas».
describe('calculateRate · recargo fijo por mando extra, una vez por sesión (RN-01, L26)', () => {
  it('no crece con el tiempo: PS4 con 3 mandos suma S/ 2.00 en 1 h y en 2 h', () => {
    expect(rate('ps4', 3, 60)).toEqual({ timeCents: 700, extrasCents: 200, totalCents: 900 });
    expect(rate('ps4', 3, 120)).toEqual({ timeCents: 1400, extrasCents: 200, totalCents: 1600 });
  });

  it('en PS4 no hay descuento desde el 4.º mando', () => {
    expect(rate('ps4', 6, 30).totalCents).toBe(350 + 5 * 100);
  });

  it('en Switch descuenta el 30 % desde el 4.º mando: S/ 0.70', () => {
    // 4.00 + 2 × 1.00 (2.º y 3.º) + 2 × 0.70 (4.º y 5.º).
    expect(rate('switch', 5, 30).totalCents).toBe(400 + 2 * 100 + 2 * 70);
  });

  it('en PS5 descuenta el 30 % desde el 4.º mando', () => {
    // 20.00 + 2 × 1.00 + 1 × 0.70.
    expect(rate('ps5', 4, 120).totalCents).toBe(2000 + 2 * 100 + 70);
  });
});

describe('extraControllersCents', () => {
  it.each([
    ['ps4', 1, 0],
    ['ps4', 2, 100],
    ['xbox', 6, 500],
    ['ps5', 3, 200],
    ['ps5', 6, 200 + 3 * 70],
  ] as const)('%s con %i mandos → %i céntimos', (consoleType, controllers, cents) => {
    expect(extraControllersCents(consoleType, controllers, 100)).toBe(cents);
  });
});

describe('calculateRate · aritmética en céntimos (TW-101)', () => {
  it('devuelve siempre céntimos enteros', () => {
    for (const consoleType of ['ps3', 'ps4', 'ps5', 'xbox', 'switch'] as const) {
      for (let controllers = 1; controllers <= 6; controllers++) {
        for (let minutes = 1; minutes <= 300; minutes += 7) {
          expect(Number.isInteger(rate(consoleType, controllers, minutes).totalCents)).toBe(true);
        }
      }
    }
  });
});

describe('calculateRate · rendimiento (TW-103, RNF-01)', () => {
  it('1000 cálculos seguidos tardan menos de 100 ms en total', () => {
    const rates = ratesOf('ps5');
    const start = performance.now();
    for (let i = 0; i < 1000; i++) {
      calculateRate({
        consoleType: 'ps5',
        controllerCount: 1 + (i % 6),
        minutes: 15 * (1 + (i % 20)),
        rates,
      });
    }
    expect(performance.now() - start).toBeLessThan(100);
  });
});

describe('proRatedCents · hora × minutos ÷ 60, redondeado hacia arriba a S/ 0.10', () => {
  it('PS4 a S/ 7.00 la hora: 37 min = 4.316 → S/ 4.40', () => {
    expect(proRatedCents(700, 37)).toBe(440);
  });

  it('una hora exacta cuesta la hora y nunca deja céntimos sueltos', () => {
    expect(proRatedCents(700, 60)).toBe(700);
    for (let minutes = 1; minutes <= 180; minutes++) {
      expect(proRatedCents(2830, minutes) % 10).toBe(0);
    }
  });
});

// L26: «≈ S/ 0.17 por minuto» en «Nueva sesión»: la hora ÷ 60, sin el redondeo del total.
describe('perMinuteCents', () => {
  it.each([
    [1000, 17],
    [800, 13],
    [700, 12],
    [500, 8],
  ])('%i céntimos la hora → %i céntimos por minuto', (hour, minute) => {
    expect(perMinuteCents(hour)).toBe(minute);
  });
});
