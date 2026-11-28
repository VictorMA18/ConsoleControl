import {
  type GameWithConsoles,
  getGamesWithConsoles,
  insertGame,
  markGameRemoved,
} from '../db/repositories/gameRepository';
import { seedGames } from '../db/seedData';
import { DUPLICATE_GAME_MESSAGE, type GameInput, gameSchema } from '../schemas/game';
import { normalizeText } from '../utils/normalizeText';

export type CatalogGame = GameWithConsoles & {
  // Viene de la semilla: dato de ejemplo, no es el inventario real del local.
  isSample: boolean;
};

const SAMPLE_IDS = new Set(seedGames.map((game) => game.id));

export async function listCatalog(): Promise<CatalogGame[]> {
  const games = await getGamesWithConsoles();
  return games.map((game) => ({ ...game, isSample: SAMPLE_IDS.has(game.id) }));
}

export type AddGameResult = { ok: true } | { ok: false; message: string };

export async function addGame(input: GameInput): Promise<AddGameResult> {
  const { name, consoleIds } = gameSchema.parse(input);
  const saved = await insertGame(name, normalizeText(name), consoleIds);
  return saved ? { ok: true } : { ok: false, message: DUPLICATE_GAME_MESSAGE };
}

export async function removeGame(id: string): Promise<void> {
  await markGameRemoved(id);
}
