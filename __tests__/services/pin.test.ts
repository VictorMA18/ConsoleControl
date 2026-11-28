import {
  changePin,
  createPin,
  hasPin,
  hasRecoveryCode,
  regenerateRecoveryCode,
  resetPinWithRecoveryCode,
  verifyPin,
} from '../../src/services/pinService';

const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
}));
let mockSalts = 0;
jest.mock('expo-crypto', () => {
  const { createHash, randomBytes } = process.getBuiltinModule('node:crypto');
  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
    getRandomBytes: (count: number) => Uint8Array.from(randomBytes(count)),
    randomUUID: () => `salt-${(mockSalts += 1)}`,
    digestStringAsync: async (_algorithm: string, text: string) =>
      createHash('sha256').update(text).digest('hex'),
  };
});

const NOW = 1_760_000_000_000;
const stored = () => [...mockStore.values()].join(' ');

describe('PIN of the configuration screen (HU-013)', () => {
  beforeEach(() => mockStore.clear());

  it('has no PIN until one is created', async () => {
    await expect(hasPin()).resolves.toBe(false);
    await createPin('4821');
    await expect(hasPin()).resolves.toBe(true);
  });

  it('opens with the right PIN and not with a wrong one', async () => {
    await createPin('4821');

    await expect(verifyPin('4821', NOW)).resolves.toEqual({ ok: true });
    await expect(verifyPin('1111', NOW)).resolves.toMatchObject({
      ok: false,
      reason: 'incorrect',
    });
  });

  it('never stores the PIN in clear text and salts the hash', async () => {
    await createPin('4821');
    const first = stored();
    await createPin('4821');

    expect(first).not.toContain('4821');
    expect(stored()).not.toBe(first);
  });

  it('makes the user wait 30 seconds after 3 wrong attempts', async () => {
    await createPin('4821');
    await verifyPin('0000', NOW);
    await verifyPin('0000', NOW);

    await expect(verifyPin('0000', NOW)).resolves.toEqual({
      ok: false,
      reason: 'locked',
      retryAt: NOW + 30_000,
    });
    // Even the right PIN waits.
    await expect(verifyPin('4821', NOW + 29_999)).resolves.toMatchObject({ reason: 'locked' });
    await expect(verifyPin('4821', NOW + 30_000)).resolves.toEqual({ ok: true });
  });

  it('starts counting again after a right PIN', async () => {
    await createPin('4821');
    await verifyPin('0000', NOW);
    await verifyPin('0000', NOW);
    await verifyPin('4821', NOW);

    await expect(verifyPin('0000', NOW)).resolves.toMatchObject({ reason: 'incorrect' });
  });
});

// L25-L26: «Cambiar PIN» con el actual y código de recuperación de 8 caracteres.
describe('changing and recovering the PIN (HU-013, L26)', () => {
  beforeEach(() => mockStore.clear());

  it('creating the PIN returns an 8 character recovery code, stored only as a salted hash', async () => {
    const code = await createPin('4821');

    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    expect(stored()).not.toContain(code);
    await expect(hasRecoveryCode()).resolves.toBe(true);
  });

  it('a PIN created before the recovery code has none', async () => {
    await createPin('4821');
    mockStore.delete('owner_pin_recovery');

    await expect(hasRecoveryCode()).resolves.toBe(false);
  });

  it('changes the PIN only with the current one', async () => {
    await createPin('4821');

    await expect(changePin('1111', '5555', NOW)).resolves.toMatchObject({
      ok: false,
      reason: 'incorrect',
    });
    await expect(verifyPin('4821', NOW)).resolves.toEqual({ ok: true });

    await expect(changePin('4821', '5555', NOW)).resolves.toEqual({ ok: true });
    await expect(verifyPin('5555', NOW)).resolves.toEqual({ ok: true });
    await expect(verifyPin('4821', NOW)).resolves.toMatchObject({ ok: false });
  });

  it('with the recovery code sets a new PIN and a new code; the old code stops working', async () => {
    const code = await createPin('4821');
    // Typed in lower case and with a dash, as it is shown.
    const typed = `${code.slice(0, 4)}-${code.slice(4)}`.toLowerCase();

    const result = await resetPinWithRecoveryCode(typed, '7777', NOW);

    expect(result).toEqual({
      ok: true,
      recoveryCode: expect.stringMatching(/^[A-HJ-NP-Z2-9]{8}$/),
    });
    await expect(verifyPin('7777', NOW)).resolves.toEqual({ ok: true });
    await expect(resetPinWithRecoveryCode(code, '8888', NOW)).resolves.toMatchObject({
      ok: false,
      reason: 'incorrect',
    });
  });

  it('makes the user wait 30 seconds after 3 wrong recovery codes', async () => {
    const code = await createPin('4821');
    await resetPinWithRecoveryCode('AAAAAAAA', '7777', NOW);
    await resetPinWithRecoveryCode('AAAAAAAA', '7777', NOW);

    await expect(resetPinWithRecoveryCode('AAAAAAAA', '7777', NOW)).resolves.toEqual({
      ok: false,
      reason: 'locked',
      retryAt: NOW + 30_000,
    });
    await expect(resetPinWithRecoveryCode(code, '7777', NOW + 1000)).resolves.toMatchObject({
      reason: 'locked',
    });
    await expect(verifyPin('4821', NOW)).resolves.toEqual({ ok: true });
  });

  it('rejects a new PIN that is not 4 digits without changing anything', async () => {
    const code = await createPin('4821');

    await expect(resetPinWithRecoveryCode(code, '12', NOW)).rejects.toThrow();
    await expect(changePin('4821', 'abcd', NOW)).rejects.toThrow();
    await expect(verifyPin('4821', NOW)).resolves.toEqual({ ok: true });
  });

  it('generating another code makes the previous one useless', async () => {
    const first = await createPin('4821');

    const second = await regenerateRecoveryCode();

    expect(second).not.toBe(first);
    await expect(resetPinWithRecoveryCode(first, '7777', NOW)).resolves.toMatchObject({
      ok: false,
    });
    await expect(resetPinWithRecoveryCode(second, '7777', NOW)).resolves.toMatchObject({
      ok: true,
    });
  });
});
