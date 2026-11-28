import { db } from '../../src/db/client';
import { getConsoles } from '../../src/db/repositories/consoleRepository';
import { getRateBlocks } from '../../src/db/repositories/rateRepository';
import { seedDatabase } from '../../src/db/seed';
import { createTestSession, startNearlyDueSession } from '../../src/services/persistenceCheck';
import { saveConfiguration } from '../../src/services/settingsService';

jest.mock('expo-sqlite', () => jest.requireActual('../../jest/expoSqliteMock'));
const mockUuid = jest.fn();
jest.mock('expo-crypto', () => ({ randomUUID: () => mockUuid() }));

let nextId = 0;
const sequentialId = () => `00000000-0000-4000-8000-${String((nextId += 1)).padStart(12, '0')}`;

const NOW = 1_760_000_000_000;

// Checklist de HU-013, punto 3: la sesión rápida de prueba (6 min restantes) se quedaba con el
// precio de la fila de 30 min, que ya no cambia al editar la hora (L24).
describe('quick test sessions of the dev screen use the edited hourly price (HU-013)', () => {
  beforeAll(async () => {
    mockUuid.mockImplementation(sequentialId);
    jest.requireMock<{ migrate: () => void }>('expo-sqlite').migrate();
    seedDatabase(db);
    const [first] = await getConsoles();
    const hour = (await getRateBlocks(first!.consoleType)).find((r) => r.blockMinutes === 60)!;
    const saved = await saveConfiguration({
      settings: {
        creditLimitCents: 500,
        auditThresholdCents: 200,
        cleaningThresholdHours: 150,
        thermalPasteThresholdHours: 500,
      },
      rates: [
        {
          consoleType: first!.consoleType,
          blockMinutes: 60,
          priceCents: hour.priceCents + 100,
          extraControllerCents: hour.extraControllerCents,
        },
      ],
    });
    expect(saved).toEqual({ ok: true });
  });

  it('«Crear sesión de prueba» charges 30 min of the new hourly price', async () => {
    const [first] = await getConsoles();
    const hour = (await getRateBlocks(first!.consoleType)).find((r) => r.blockMinutes === 60)!;

    const session = await createTestSession(NOW);

    expect(session.totalCents).toBe(hour.priceCents / 2);
  });

  it('«Sesión con 6 min restantes» also uses the new hourly price', async () => {
    const result = await startNearlyDueSession(NOW);
    if (!result.ok) {
      throw new Error(result.message);
    }
    const target = (await getConsoles()).find((c) => c.id === result.session.consoleId)!;
    const hour = (await getRateBlocks(target.consoleType)).find((r) => r.blockMinutes === 60)!;

    expect(result.session.totalCents).toBe(hour.priceCents / 2);
  });
});
