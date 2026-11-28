import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { consoles } from './consoles';
import { controlColumns } from './controlColumns';

// Catálogo de juegos (HU-016). Quitar un juego no borra la fila: se marca removed_at, porque el
// respaldo en la nube es en un solo sentido y no borra (ADR 0008 y 0016).
export const games = sqliteTable(
  'games',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    // Nombre normalizado (normalizeText): evita duplicados.
    searchName: text('search_name').notNull(),
    removedAt: integer('removed_at'),
    ...controlColumns,
  },
  (table) => [
    // Solo entre los juegos sin quitar: uno quitado se puede volver a agregar.
    uniqueIndex('games_search_name_idx')
      .on(table.searchName)
      .where(sql`removed_at is null`),
    index('games_sync_status_idx').on(table.syncStatus),
  ],
);

// En qué consolas del inventario está cada juego.
export const gameConsoles = sqliteTable(
  'game_consoles',
  {
    id: text('id').primaryKey(),
    gameId: text('game_id')
      .notNull()
      .references(() => games.id),
    consoleId: text('console_id')
      .notNull()
      .references(() => consoles.id),
    ...controlColumns,
  },
  (table) => [
    uniqueIndex('game_consoles_game_id_console_id_idx').on(table.gameId, table.consoleId),
    index('game_consoles_sync_status_idx').on(table.syncStatus),
  ],
);

export type Game = typeof games.$inferSelect;
