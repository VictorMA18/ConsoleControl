import {
  type GameWithConsoles,
  getGamesWithConsoles,
  insertGame,
  markGameRemoved,
  replaceGame,
} from '../db/repositories/gameRepository';
import {
  DUPLICATE_GAME_MESSAGE,
  type GameInput,
  gameSchema,
  MISSING_GAME_MESSAGE,
} from '../schemas/game';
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

// Cambia el nombre y las consolas de un juego (T23, Fase 4).
export async function editGame(id: string, input: GameInput): Promise<AddGameResult> {
  const { name, consoleIds } = gameSchema.parse(input);
  const result = await replaceGame(id, name, normalizeText(name), consoleIds);
  if (result === 'ok') {
    return { ok: true };
  }
  return {
    ok: false,
    message: result === 'duplicate' ? DUPLICATE_GAME_MESSAGE : MISSING_GAME_MESSAGE,
  };
}

export async function removeGame(id: string): Promise<void> {
  await markGameRemoved(id);
}
