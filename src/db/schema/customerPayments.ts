import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { controlColumns } from './controlColumns';
import { customers } from './customers';
import { DEBT_PAYMENT_METHODS } from './enums';
import { shifts } from './shifts';

// Abonos a la deuda de un cliente (HU-011). Entran en el turno abierto por su método (HU-007).
export const customerPayments = sqliteTable(
  'customer_payments',
  {
    id: text('id').primaryKey(),
    customerId: text('customer_id')
      .notNull()
      .references(() => customers.id),
    method: text('method', { enum: DEBT_PAYMENT_METHODS }).notNull(),
    amountCents: integer('amount_cents').notNull(),
    shiftId: text('shift_id')
      .notNull()
      .references(() => shifts.id),
    ...controlColumns,
  },
  (table) => [
    index('customer_payments_customer_id_idx').on(table.customerId),
    index('customer_payments_shift_id_idx').on(table.shiftId),
    index('customer_payments_sync_status_idx').on(table.syncStatus),
    check('customer_payments_amount_cents_check', sql`amount_cents > 0`),
  ],
);

export type CustomerPayment = typeof customerPayments.$inferSelect;
