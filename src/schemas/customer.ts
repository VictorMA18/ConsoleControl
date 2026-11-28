import { z } from 'zod';

import { DEBT_PAYMENT_METHODS } from '../db/schema/enums';

// Abono a la deuda de un cliente (HU-011).
export const debtPaymentSchema = z.object({
  customerId: z.uuid(),
  method: z.enum(DEBT_PAYMENT_METHODS, { error: 'Elige un método de pago' }),
  amountCents: z.number().int().positive('El monto debe ser mayor a cero'),
});
