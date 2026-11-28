import { z } from 'zod';

import { CONSOLE_TYPES, RATE_BLOCK_MINUTES } from '../db/schema/enums';

// Configuración de tarifas y reglas (HU-013). Montos en céntimos enteros.
const WHOLE_MESSAGE = 'Escribe un número válido';

const whole = z.number({ error: WHOLE_MESSAGE }).int(WHOLE_MESSAGE);
const notNegative = whole.min(0, 'No puede ser negativo');
const positive = whole.min(1, 'Debe ser mayor que 0');

export const settingsSchema = z.object({
  creditLimitCents: notNegative,
  auditThresholdCents: notNegative,
  cleaningThresholdHours: positive,
  thermalPasteThresholdHours: positive,
});

export const ratePriceSchema = z.object({
  consoleType: z.enum(CONSOLE_TYPES),
  blockMinutes: z.literal(RATE_BLOCK_MINUTES),
  priceCents: positive,
  extraControllerCents: notNegative,
});

export const configurationSchema = z.object({
  settings: settingsSchema,
  rates: z.array(ratePriceSchema),
});

export type ConfigurationInput = z.infer<typeof configurationSchema>;
