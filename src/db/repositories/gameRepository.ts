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

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

// ¿Hay otro juego sin quitar con ese nombre normalizado? (exceptId: el juego que se está editando)
function isNameTaken(tx: Tx, searchName: string, exceptId?: string): boolean {
  const duplicate = tx
    .select({ id: games.id })
    .from(games)
    .where(and(eq(games.searchName, searchName), isNull(games.removedAt)))
    .get();
  return duplicate !== undefined && duplicate.id !== exceptId;
}

// Paso compartido del alta y la edición: el juego nuevo y sus consolas.
function insertGameRows(tx: Tx, name: string, searchName: string, consoleIds: readonly string[]) {
  const gameId = randomUUID();
  tx.insert(games).values({ id: gameId, name, searchName }).run();
  tx.insert(gameConsoles)
    .values(consoleIds.map((consoleId) => ({ id: randomUUID(), gameId, consoleId })))
    .run();
}

// Guarda el juego y sus consolas en una sola transacción. Devuelve false si ya hay un juego sin
// quitar con el mismo nombre normalizado.
export async function insertGame(
  name: string,
  searchName: string,
  consoleIds: readonly string[],
): Promise<boolean> {
  return db.transaction((tx) => {
    if (isNameTaken(tx, searchName)) {
      return false;
    }
    insertGameRows(tx, name, searchName, consoleIds);
    return true;
  });
}

export type ReplaceGameResult = 'ok' | 'duplicate' | 'missing';

// Edición de un juego (T23, Fase 4): en una sola transacción se marca quitado el juego anterior y
// se guarda uno nuevo con el nombre y las consolas nuevas. No se borra ni se cambia ninguna fila
// de vínculos, porque el respaldo en la nube es en un solo sentido y no borra (ADR 0008 y 0016).
export async function replaceGame(
  id: string,
  name: string,
  searchName: string,
  consoleIds: readonly string[],
  now: number = Date.now(),
): Promise<ReplaceGameResult> {
  return db.transaction((tx) => {
    const current = tx
      .select({ id: games.id })
      .from(games)
      .where(and(eq(games.id, id), isNull(games.removedAt)))
      .get();
    if (!current) {
      return 'missing';
    }
    if (isNameTaken(tx, searchName, id)) {
      return 'duplicate';
    }
    tx.update(games).set({ removedAt: now }).where(eq(games.id, id)).run();
    insertGameRows(tx, name, searchName, consoleIds);
    return 'ok';
  });
}

export async function markGameRemoved(id: string, now: number = Date.now()): Promise<void> {
  db.update(games).set({ removedAt: now }).where(eq(games.id, id)).run();
}
