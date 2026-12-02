import { db } from '../../src/db/client';
import { getConsoles, getConsolesWithStock } from '../../src/db/repositories/consoleRepository';
import { getGamesWithConsoles } from '../../src/db/repositories/gameRepository';
import { getEquipment } from '../../src/db/repositories/healthRepository';
import { seedDatabase } from '../../src/db/seed';

jest.mock('expo-sqlite', () => jest.requireActual('../../jest/expoSqliteMock'));
jest.mock('expo-crypto', () => {
  let next = 0;
  return {
    randomUUID: () => `00000000-0000-4000-8000-${String((next += 1)).padStart(12, '0')}`,
  };
});

// With 15 consoles an alphabetical order would put «MAQ #10» before «MAQ #2» on every screen.
const NAMES = Array.from({ length: 15 }, (_, index) => `MAQ #${index + 1}`);

describe('console order', () => {
  beforeAll(() => {
    jest.requireMock<{ migrate: () => void }>('expo-sqlite').migrate();
    seedDatabase(db);
  });

  it('follows the number in the name in every list of consoles', async () => {
    expect((await getConsoles()).map((c) => c.name)).toEqual(NAMES);
    expect((await getConsolesWithStock()).map((c) => c.name)).toEqual(NAMES);
    expect((await getEquipment()).map((c) => c.name)).toEqual(NAMES);
  });

  it('lists the consoles of a game by number', async () => {
    const minecraft = (await getGamesWithConsoles()).find((game) => game.name === 'Minecraft');

    expect(minecraft?.consoles.map((c) => c.name)).toEqual(NAMES);
  });
});
