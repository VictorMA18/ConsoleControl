import { and, asc, eq, isNull } from 'drizzle-orm';
import { randomUUID } from 'expo-crypto';

import { db } from '../client';
import { byConsoleName } from '../consoleOrder';
import { consoles, type Game, gameConsoles, games } from '../schema';
import type { ConsoleType } from '../schema/enums';

export type GameConsole = { id: string; name: string; consoleType: ConsoleType };
export type GameWithConsoles = Pick<Game, 'id' | 'name'> & { consoles: GameConsole[] };

// Juegos sin quitar, por nombre, con las consolas donde están (HU-016).
export async function getGamesWithConsoles(): Promise<GameWithConsoles[]> {
  const rows = db
    .select({
      id: games.id,
      name: games.name,
      console: { id: consoles.id, name: consoles.name, consoleType: consoles.consoleType },
    })
    .from(games)
    .innerJoin(gameConsoles, eq(gameConsoles.gameId, games.id))
    .innerJoin(consoles, eq(consoles.id, gameConsoles.consoleId))
    .where(isNull(games.removedAt))
    .orderBy(asc(games.searchName), ...byConsoleName)
    .all();
  const byId = new Map<string, GameWithConsoles>();
  for (const row of rows) {
    const game = byId.get(row.id) ?? { id: row.id, name: row.name, consoles: [] };
    game.consoles.push(row.console);
    byId.set(row.id, game);
  }
  return [...byId.values()];
}

// Guarda el juego y sus consolas en una sola transacción. Devuelve false si ya hay un juego sin
// quitar con el mismo nombre normalizado.
export async function insertGame(
  name: string,
  searchName: string,
  consoleIds: readonly string[],
): Promise<boolean> {
  return db.transaction((tx) => {
    const duplicate = tx
      .select({ id: games.id })
      .from(games)
      .where(and(eq(games.searchName, searchName), isNull(games.removedAt)))
      .get();
    if (duplicate) {
      return false;
    }
    const gameId = randomUUID();
    tx.insert(games).values({ id: gameId, name, searchName }).run();
    tx.insert(gameConsoles)
      .values(consoleIds.map((consoleId) => ({ id: randomUUID(), gameId, consoleId })))
      .run();
    return true;
  });
}

export async function markGameRemoved(id: string, now: number = Date.now()): Promise<void> {
  db.update(games).set({ removedAt: now }).where(eq(games.id, id)).run();
}
