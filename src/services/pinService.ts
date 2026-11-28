import { CryptoDigestAlgorithm, digestStringAsync, getRandomBytes, randomUUID } from 'expo-crypto';
import { getItemAsync, setItemAsync } from 'expo-secure-store';

import { pinSchema } from '../schemas/pin';

// PIN de 4 dígitos que protege la configuración (HU-013). Solo se guarda un hash con sal en el
// almacenamiento seguro. Evita cambios accidentales o curiosos: no es seguridad fuerte.
// Si se olvida, se cambia con un código de recuperación de 8 caracteres que se muestra una sola
// vez y también se guarda como hash con sal (L25-L26).
const PIN_KEY = 'owner_pin';
const ATTEMPTS_KEY = 'owner_pin_attempts';
const RECOVERY_KEY = 'owner_pin_recovery';
const RECOVERY_ATTEMPTS_KEY = 'owner_pin_recovery_attempts';

export const MAX_ATTEMPTS = 3;
export const LOCK_MS = 30_000;
export const RECOVERY_CODE_LENGTH = 8;
// Sin 0/O, 1/I/L para que no se confundan al anotarlo.
const RECOVERY_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export type VerifyPinResult =
  | { ok: true }
  | { ok: false; reason: 'incorrect'; attemptsLeft: number }
  | { ok: false; reason: 'locked'; retryAt: number };

export type ResetPinResult =
  { ok: true; recoveryCode: string } | Exclude<VerifyPinResult, { ok: true }>;

type Attempts = { failed: number; lockedUntil: number };
type Secret = { salt: string; hash: string };
const NO_ATTEMPTS: Attempts = { failed: 0, lockedUntil: 0 };

const hashOf = (salt: string, value: string) =>
  digestStringAsync(CryptoDigestAlgorithm.SHA256, `${salt}:${value}`);

async function read<T>(key: string): Promise<T | null> {
  const value = await getItemAsync(key);
  return value === null ? null : (JSON.parse(value) as T);
}

const write = (key: string, value: unknown) => setItemAsync(key, JSON.stringify(value));

async function saveSecret(key: string, value: string): Promise<void> {
  const salt = randomUUID();
  await write(key, { salt, hash: await hashOf(salt, value) });
}

// Mayúsculas y sin guion ni espacios: se acepta como se muestra («ABCD-EFGH») o como se anotó.
const normalizeCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

function newRecoveryCode(): string {
  return Array.from(
    getRandomBytes(RECOVERY_CODE_LENGTH),
    (byte) => RECOVERY_ALPHABET[byte % RECOVERY_ALPHABET.length],
  ).join('');
}

// Compara contra el secreto guardado con la espera tras fallos. Los intentos se guardan para que
// cerrar la app no salte la espera.
async function checkWithLockout(
  secretKey: string,
  attemptsKey: string,
  value: string,
  now: number,
): Promise<VerifyPinResult> {
  const attempts = (await read<Attempts>(attemptsKey)) ?? NO_ATTEMPTS;
  if (now < attempts.lockedUntil) {
    return { ok: false, reason: 'locked', retryAt: attempts.lockedUntil };
  }
  const saved = await read<Secret>(secretKey);
  if (saved && (await hashOf(saved.salt, value)) === saved.hash) {
    await write(attemptsKey, NO_ATTEMPTS);
    return { ok: true };
  }
  const failed = attempts.failed + 1;
  if (failed >= MAX_ATTEMPTS) {
    const retryAt = now + LOCK_MS;
    await write(attemptsKey, { failed: 0, lockedUntil: retryAt });
    return { ok: false, reason: 'locked', retryAt };
  }
  await write(attemptsKey, { failed, lockedUntil: 0 });
  return { ok: false, reason: 'incorrect', attemptsLeft: MAX_ATTEMPTS - failed };
}

export async function hasPin(): Promise<boolean> {
  return (await read(PIN_KEY)) !== null;
}

// Los celulares con PIN creado antes del código no tienen uno: la configuración invita a generarlo.
export async function hasRecoveryCode(): Promise<boolean> {
  return (await read(RECOVERY_KEY)) !== null;
}

// Crea el PIN y devuelve el código de recuperación, que no se vuelve a mostrar.
export async function createPin(pin: string): Promise<string> {
  await saveSecret(PIN_KEY, pinSchema.parse(pin));
  await write(ATTEMPTS_KEY, NO_ATTEMPTS);
  return regenerateRecoveryCode();
}

export function verifyPin(pin: string, now: number = Date.now()): Promise<VerifyPinResult> {
  return checkWithLockout(PIN_KEY, ATTEMPTS_KEY, pin, now);
}

// «Cambiar PIN»: solo con el PIN actual, con la misma espera tras fallos. El código de
// recuperación sigue valiendo.
export async function changePin(
  currentPin: string,
  newPin: string,
  now: number = Date.now(),
): Promise<VerifyPinResult> {
  const valid = pinSchema.parse(newPin);
  const result = await verifyPin(currentPin, now);
  if (result.ok) {
    await saveSecret(PIN_KEY, valid);
  }
  return result;
}

// «Olvidé mi PIN»: con el código se pone un PIN nuevo y se genera otro código; el anterior deja
// de servir. Tras 3 códigos incorrectos se espera 30 segundos.
export async function resetPinWithRecoveryCode(
  code: string,
  newPin: string,
  now: number = Date.now(),
): Promise<ResetPinResult> {
  const valid = pinSchema.parse(newPin);
  const result = await checkWithLockout(
    RECOVERY_KEY,
    RECOVERY_ATTEMPTS_KEY,
    normalizeCode(code),
    now,
  );
  if (!result.ok) {
    return result;
  }
  await saveSecret(PIN_KEY, valid);
  await write(ATTEMPTS_KEY, NO_ATTEMPTS);
  return { ok: true, recoveryCode: await regenerateRecoveryCode() };
}

// Genera otro código (desde la configuración, ya con el PIN): el anterior deja de servir.
export async function regenerateRecoveryCode(): Promise<string> {
  const code = newRecoveryCode();
  await saveSecret(RECOVERY_KEY, code);
  await write(RECOVERY_ATTEMPTS_KEY, NO_ATTEMPTS);
  return code;
}

// Para mostrarlo: «ABCD-EFGH».
export function formatRecoveryCode(code: string): string {
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}
