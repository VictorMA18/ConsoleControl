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

// El mismo esquema para el formulario: lo escrito (soles u horas) pasa a céntimos o enteros. Un
// texto que no es un número queda como NaN y se rechaza con el mensaje del campo.
export function parseSoles(text: string): number {
  return /^-?\d+([.,]\d{1,2})?$/.test(text.trim())
    ? Math.round(Number(text.trim().replace(',', '.')) * 100)
    : Number.NaN;
}
const soles = z.string().transform(parseSoles);
const hours = z.string().transform((text) => (text.trim() === '' ? Number.NaN : Number(text)));

export const configurationFormSchema = z.object({
  settings: z.object({
    creditLimitCents: soles.pipe(notNegative),
    auditThresholdCents: soles.pipe(notNegative),
    cleaningThresholdHours: hours.pipe(positive),
    thermalPasteThresholdHours: hours.pipe(positive),
  }),
  rates: z.array(
    ratePriceSchema.extend({
      priceCents: soles.pipe(positive),
      extraControllerCents: soles.pipe(notNegative),
    }),
  ),
});

export type ConfigurationFormValues = z.input<typeof configurationFormSchema>;
