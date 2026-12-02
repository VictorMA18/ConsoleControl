import {
  type GameWithConsoles,
  getGamesWithConsoles,
  insertGame,
  markGameRemoved,
} from '../db/repositories/gameRepository';
import { DUPLICATE_GAME_MESSAGE, type GameInput, gameSchema } from '../schemas/game';
import { normalizeText } from '../utils/normalizeText';

export type CatalogGame = GameWithConsoles;

export async function listCatalog(): Promise<CatalogGame[]> {
  return getGamesWithConsoles();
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
