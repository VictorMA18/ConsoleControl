import { normalizeText } from '../utils/normalizeText';

// Con la búsqueda vacía no se muestra todo el catálogo de golpe.
export const EMPTY_QUERY_LIMIT = 20;

// Búsqueda del catálogo (HU-016): coincidencia parcial sin distinguir mayúsculas ni tildes.
export function searchGames<T extends { name: string }>(query: string, games: readonly T[]): T[] {
  const needle = normalizeText(query);
  if (!needle) {
    return games.slice(0, EMPTY_QUERY_LIMIT);
  }
  return games.filter((game) => normalizeText(game.name).includes(needle));
}
