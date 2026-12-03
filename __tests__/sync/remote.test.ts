// Fase 4 (S4, RN-09): without Supabase configured the app starts and the sync stays inactive.
describe('getRemoteStore', () => {
  const saved = { ...process.env };

  afterEach(() => {
    process.env = { ...saved };
    jest.resetModules();
  });

  // A fresh module each time: the store is cached after the first call.
  const load = () =>
    jest.requireActual<typeof import('../../src/sync/remote')>('../../src/sync/remote');

  it('returns no cloud when the Supabase variables are not set', () => {
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

    expect(load().getRemoteStore()).toBeNull();
  });

  it('returns no cloud when only one of the two variables is set', () => {
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.invalid';
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

    expect(load().getRemoteStore()).toBeNull();
  });
});
