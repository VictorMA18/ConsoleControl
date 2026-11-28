import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { controlColumns } from './controlColumns';
import { controllers } from './controllers';
import { SESSION_EVENT_TYPES } from './enums';
import { sessions } from './sessions';

// Hechos ocurridos durante una sesión, empezando por la sustitución de un mando averiado (HU-015).
export const sessionEvents = sqliteTable(
  'session_events',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => sessions.id),
    type: text('type', { enum: SESSION_EVENT_TYPES }).notNull(),
    oldControllerId: text('old_controller_id')
      .notNull()
      .references(() => controllers.id),
    newControllerId: text('new_controller_id')
      .notNull()
      .references(() => controllers.id),
    occurredAt: integer('occurred_at').notNull(),
    ...controlColumns,
  },
  (table) => [
    index('session_events_session_id_idx').on(table.sessionId),
    index('session_events_sync_status_idx').on(table.syncStatus),
  ],
);

export type SessionEvent = typeof sessionEvents.$inferSelect;
export type NewSessionEvent = typeof sessionEvents.$inferInsert;
