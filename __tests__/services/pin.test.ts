import { createPin, hasPin, verifyPin } from '../../src/services/pinService';

const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
}));
let mockSalts = 0;
jest.mock('expo-crypto', () => {
  const { createHash } = process.getBuiltinModule('node:crypto');
  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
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
