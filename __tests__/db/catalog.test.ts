import { db } from '../../src/db/client';
import { getPendingRecords } from '../../src/db/repositories/syncRepository';
import { seedDatabase } from '../../src/db/seed';
import { seedConsoles, seedGames } from '../../src/db/seedData';
import { addGame, editGame, listCatalog, removeGame } from '../../src/services/gameService';

jest.mock('expo-sqlite', () => jest.requireActual('../../jest/expoSqliteMock'));
jest.mock('expo-crypto', () => {
  let next = 0;
  return {
    randomUUID: () => `00000000-0000-4000-8000-${String((next += 1)).padStart(12, '0')}`,
  };
});

const SWITCH = seedConsoles[4]!.id as string;
const zelda = { name: 'Zelda', consoleIds: [SWITCH] };

const find = async (name: string) => (await listCatalog()).find((game) => game.name === name);

// The tests share one database and build on each other, in order.
describe('catalog on SQLite (HU-016)', () => {
  beforeAll(() => {
    jest.requireMock<{ migrate: () => void }>('expo-sqlite').migrate();
    seedDatabase(db);
  });

  it('loads the example games with their consoles', async () => {
    const catalog = await listCatalog();

    expect(catalog).toHaveLength(seedGames.length);
    expect((await find('EA Sports FC 25'))?.consoles.map((c) => c.name)).toEqual([
      'MAQ #2',
      'MAQ #3',
      'MAQ #4',
      'MAQ #8',
      'MAQ #9',
      'MAQ #10',
      'MAQ #11',
      'MAQ #12',
      'MAQ #13',
    ]);
  });

  it('does not load the example games twice', async () => {
    seedDatabase(db);

    expect(await listCatalog()).toHaveLength(seedGames.length);
  });

  it('adds a game', async () => {
    expect(await addGame(zelda)).toEqual({ ok: true });

    expect(await find('Zelda')).toMatchObject({ name: 'Zelda' });
  });

  it('rejects a duplicate name that differs only in case and spaces', async () => {
    expect(await addGame({ ...zelda, name: '  ZELDA ' })).toEqual({
      ok: false,
      message: 'Ese juego ya está en el catálogo',
    });
    expect(await listCatalog()).toHaveLength(seedGames.length + 1);
  });

  it('removes a game from the catalog but keeps its row for the backup', async () => {
    await removeGame((await find('Zelda'))!.id);

    expect(await find('Zelda')).toBeUndefined();
    const rows = await getPendingRecords('games');
    expect(rows.find((row) => row.name === 'Zelda')?.removed_at).toEqual(expect.any(Number));
  });

  it('can add a removed game again', async () => {
    expect(await addGame(zelda)).toEqual({ ok: true });
    expect(await find('Zelda')).toBeDefined();
  });

  // T23 (Fase 4): editing saves the new data and keeps the old row, marked as removed, for the
  // one-way backup (nothing is deleted).
  it('edits the name and consoles of a game and keeps the old row for the backup', async () => {
    const PS4 = seedConsoles[1]!.id as string;
    const before = (await getPendingRecords('games')).length;

    expect(
      await editGame((await find('Zelda'))!.id, { name: 'Zelda TOTK', consoleIds: [PS4, SWITCH] }),
    ).toEqual({ ok: true });

    expect(await find('Zelda')).toBeUndefined();
    expect((await find('Zelda TOTK'))?.consoles.map((c) => c.id).sort()).toEqual(
      [PS4, SWITCH].sort(),
    );
    expect(await listCatalog()).toHaveLength(seedGames.length + 1);
    const rows = await getPendingRecords('games');
    expect(rows).toHaveLength(before + 1);
    expect(rows.filter((row) => row.name === 'Zelda').every((row) => row.removed_at)).toBe(true);
  });

  it('keeps the same name while changing its consoles', async () => {
    const id = (await find('Zelda TOTK'))!.id;

    expect(await editGame(id, { name: ' zelda totk ', consoleIds: [SWITCH] })).toEqual({
      ok: true,
    });

    expect((await find('zelda totk'))?.consoles.map((c) => c.id)).toEqual([SWITCH]);
  });

  it('does not rename a game to the name of another one', async () => {
    const id = (await find('zelda totk'))!.id;

    expect(await editGame(id, { name: 'EA SPORTS FC 25', consoleIds: [SWITCH] })).toEqual({
      ok: false,
      message: 'Ese juego ya está en el catálogo',
    });
    expect(await find('zelda totk')).toBeDefined();
  });

  it('does not edit a game that was already removed', async () => {
    const id = (await find('zelda totk'))!.id;
    await removeGame(id);

    expect(await editGame(id, { name: 'Otro', consoleIds: [SWITCH] })).toEqual({
      ok: false,
      message: 'Ese juego ya no está en el catálogo',
    });
    expect(await find('Otro')).toBeUndefined();
    expect(await addGame(zelda)).toEqual({ ok: true });
  });

  it('does not bring back removed examples on the next start', async () => {
    for (const game of await listCatalog()) {
      await removeGame(game.id);
    }

    seedDatabase(db);

    expect(await listCatalog()).toEqual([]);
  });

  it('leaves games and their consoles pending to upload', async () => {
    expect((await getPendingRecords('games')).length).toBeGreaterThan(0);
    expect((await getPendingRecords('game_consoles'))[0]).toEqual(
      expect.objectContaining({ game_id: expect.any(String), console_id: expect.any(String) }),
    );
  });
});
