import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { controlColumns } from './controlColumns';
import { SETTING_KEYS } from './enums';

// Reglas configurables, una fila por clave (HU-013). Una clave sin fila usa su valor por defecto.
export const settings = sqliteTable(
  'settings',
  {
    id: text('id').primaryKey(),
    key: text('key', { enum: SETTING_KEYS }).notNull(),
    value: integer('value').notNull(),
    ...controlColumns,
  },
  (table) => [
    uniqueIndex('settings_key_idx').on(table.key),
    index('settings_sync_status_idx').on(table.syncStatus),
  ],
);

export type SettingRow = typeof settings.$inferSelect;
