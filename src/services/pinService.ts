import { CryptoDigestAlgorithm, digestStringAsync, randomUUID } from 'expo-crypto';
import { getItemAsync, setItemAsync } from 'expo-secure-store';

import { pinSchema } from '../schemas/pin';

// PIN de 4 dígitos que protege la configuración (HU-013). Solo se guarda un hash con sal en el
// almacenamiento seguro. Evita cambios accidentales o curiosos: no es seguridad fuerte.
const PIN_KEY = 'owner_pin';
const ATTEMPTS_KEY = 'owner_pin_attempts';

export const MAX_ATTEMPTS = 3;
export const LOCK_MS = 30_000;

export type VerifyPinResult =
  | { ok: true }
  | { ok: false; reason: 'incorrect'; attemptsLeft: number }
  | { ok: false; reason: 'locked'; retryAt: number };

type Attempts = { failed: number; lockedUntil: number };
const NO_ATTEMPTS: Attempts = { failed: 0, lockedUntil: 0 };

const hashOf = (salt: string, pin: string) =>
  digestStringAsync(CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);

async function read<T>(key: string): Promise<T | null> {
  const value = await getItemAsync(key);
  return value === null ? null : (JSON.parse(value) as T);
}

const write = (key: string, value: unknown) => setItemAsync(key, JSON.stringify(value));

export async function hasPin(): Promise<boolean> {
  return (await read(PIN_KEY)) !== null;
}

export async function createPin(pin: string): Promise<void> {
  const salt = randomUUID();
  await write(PIN_KEY, { salt, hash: await hashOf(salt, pinSchema.parse(pin)) });
  await write(ATTEMPTS_KEY, NO_ATTEMPTS);
}

// Los intentos fallidos se guardan para que cerrar la app no salte la espera.
export async function verifyPin(pin: string, now: number = Date.now()): Promise<VerifyPinResult> {
  const attempts = (await read<Attempts>(ATTEMPTS_KEY)) ?? NO_ATTEMPTS;
  if (now < attempts.lockedUntil) {
    return { ok: false, reason: 'locked', retryAt: attempts.lockedUntil };
  }
  const saved = await read<{ salt: string; hash: string }>(PIN_KEY);
  if (saved && (await hashOf(saved.salt, pin)) === saved.hash) {
    await write(ATTEMPTS_KEY, NO_ATTEMPTS);
    return { ok: true };
  }
  const failed = attempts.failed + 1;
  if (failed >= MAX_ATTEMPTS) {
    const retryAt = now + LOCK_MS;
    await write(ATTEMPTS_KEY, { failed: 0, lockedUntil: retryAt });
    return { ok: false, reason: 'locked', retryAt };
  }
  await write(ATTEMPTS_KEY, { failed, lockedUntil: 0 });
  return { ok: false, reason: 'incorrect', attemptsLeft: MAX_ATTEMPTS - failed };
}
