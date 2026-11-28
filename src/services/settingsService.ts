import { getRates } from '../db/repositories/rateRepository';
import { getSettingEntries, saveSettingsAndRates } from '../db/repositories/settingsRepository';
import type { Rate } from '../db/schema';
import { configurationSchema } from '../schemas/settings';
import { DEFAULT_SETTINGS, SETTING_KEY_BY_FIELD, type Settings } from './settings';

const FIELDS = Object.keys(SETTING_KEY_BY_FIELD) as (keyof Settings)[];

// Reglas vigentes: lo guardado y, para lo que falte, el valor por defecto (HU-013).
export async function getSettings(): Promise<Settings> {
  const saved = new Map((await getSettingEntries()).map((e) => [e.key, e.value]));
  const current = { ...DEFAULT_SETTINGS };
  for (const field of FIELDS) {
    current[field] = saved.get(SETTING_KEY_BY_FIELD[field]) ?? current[field];
  }
  return current;
}

// Tarifario completo, para editar los precios (HU-013).
export async function listRates(): Promise<Rate[]> {
  return getRates();
}

export type SaveConfigurationResult =
  { ok: true } | { ok: false; errors: { field: string; message: string }[] };

// Guarda reglas y precios solo si todo es válido (HU-013).
export async function saveConfiguration(rawInput: unknown): Promise<SaveConfigurationResult> {
  const parsed = configurationSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    };
  }
  const { settings, rates } = parsed.data;
  await saveSettingsAndRates(
    FIELDS.map((field) => ({ key: SETTING_KEY_BY_FIELD[field], value: settings[field] })),
    rates,
  );
  return { ok: true };
}
