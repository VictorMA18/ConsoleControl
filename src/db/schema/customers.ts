import { index, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { controlColumns } from './controlColumns';

// Clientes que compran al fiado (HU-011). El saldo no se guarda: se calcula.
export const customers = sqliteTable(
  'customers',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    // Nombre normalizado (normalizeText): evita duplicados por mayúsculas o tildes.
    searchName: text('search_name').notNull(),
    ...controlColumns,
  },
  (table) => [
    uniqueIndex('customers_search_name_idx').on(table.searchName),
    index('customers_sync_status_idx').on(table.syncStatus),
  ],
);

export type Customer = typeof customers.$inferSelect;
