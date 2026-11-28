import { db } from '../../src/db/client';
import { getEquipment } from '../../src/db/repositories/healthRepository';
import { getRateBlocks } from '../../src/db/repositories/rateRepository';
import { getPendingRecords } from '../../src/db/repositories/syncRepository';
import { seedDatabase } from '../../src/db/seed';
import { registerPayment } from '../../src/services/paymentService';
import { endSessionForPayment, startSession } from '../../src/services/sessionService';
import { getSettings, saveConfiguration } from '../../src/services/settingsService';
import { closeCurrentShift, getShiftOverview } from '../../src/services/shiftService';
import { SYNC_TABLES } from '../../src/sync/types';

jest.mock('expo-sqlite', () => jest.requireActual('../../jest/expoSqliteMock'));
const mockUuid = jest.fn();
jest.mock('expo-crypto', () => ({ randomUUID: () => mockUuid() }));

let nextId = 0;
const sequentialId = () => `00000000-0000-4000-8000-${String((nextId += 1)).padStart(12, '0')}`;

const START = 1_760_000_000_000;
const MINUTE = 60_000;

const DEFAULTS = {
  creditLimitCents: 500,
  auditThresholdCents: 200,
  cleaningThresholdHours: 150,
  thermalPasteThresholdHours: 500,
};

const hourRate = (priceCents: number, extraControllerCents = 450) => ({
  consoleType: 'ps5' as const,
  blockMinutes: 60,
  priceCents,
  extraControllerCents,
});

const hourPrice = async () =>
  (await getRateBlocks('ps5')).find((r) => r.blockMinutes === 60)!.priceCents;

async function startFreeSession() {
  const console = (await getEquipment()).find(
    (c) => c.consoleType === 'ps5' && c.status === 'disponible',
  )!;
  const result = await startSession(
    { consoleId: console.id, controllerCount: 1, mode: 'libre' },
    START,
  );
  if (!result.ok) {
    throw new Error(result.message);
  }
  return result.session.id;
}

// Ends the session after one hour, pays it so the console is free again and returns the amount.
async function charge(sessionId: string) {
  const ended = await endSessionForPayment(sessionId, START + 60 * MINUTE);
  if (!ended.ok) {
    throw new Error(ended.message);
  }
  const amountCents = ended.session.totalCents;
  const paid = await registerPayment({
    sessionId,
    payments: [{ method: 'efectivo', amountCents }],
  });
  if (!paid.ok) {
    throw new Error(paid.message);
  }
  return amountCents;
}

describe('configuration of rates and rules (HU-013)', () => {
  beforeAll(() => {
    mockUuid.mockImplementation(sequentialId);
    jest.requireMock<{ migrate: () => void }>('expo-sqlite').migrate();
    seedDatabase(db);
  });

  it('uses the current constants while nothing has been saved', async () => {
    await expect(getSettings()).resolves.toEqual(DEFAULTS);
  });

  it.each([
    [{ ...DEFAULTS }, [hourRate(0)], 'rates.0.priceCents'],
    [{ ...DEFAULTS }, [hourRate(1000, -10)], 'rates.0.extraControllerCents'],
    [{ ...DEFAULTS, creditLimitCents: -1 }, [], 'settings.creditLimitCents'],
    [{ ...DEFAULTS, auditThresholdCents: -1 }, [], 'settings.auditThresholdCents'],
    [{ ...DEFAULTS, cleaningThresholdHours: 0 }, [], 'settings.cleaningThresholdHours'],
    [{ ...DEFAULTS, thermalPasteThresholdHours: 1.5 }, [], 'settings.thermalPasteThresholdHours'],
    [{ ...DEFAULTS, creditLimitCents: Number.NaN }, [], 'settings.creditLimitCents'],
  ])('rejects an invalid value and saves nothing (%#)', async (settings, rates, field) => {
    const result = await saveConfiguration({ settings, rates });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toEqual([{ field, message: expect.any(String) }]);
    }
    await expect(getSettings()).resolves.toEqual(DEFAULTS);
    await expect(hourPrice()).resolves.toBe(1000);
  });

  // RN-08: the session keeps the prices it started with.
  it('a price change applies to new sessions and not to the one in progress', async () => {
    const running = await startFreeSession();

    await expect(
      saveConfiguration({ settings: DEFAULTS, rates: [hourRate(1500)] }),
    ).resolves.toEqual({ ok: true });

    await expect(charge(running)).resolves.toBe(1000);
    await expect(startFreeSession().then(charge)).resolves.toBe(1500);
  });

  it('closes the shift with the configured audit threshold', async () => {
    await saveConfiguration({ settings: { ...DEFAULTS, auditThresholdCents: 350 }, rates: [] });
    const { payments } = await getShiftOverview();
    const cashCents = payments.reduce((total, payment) => total + payment.amountCents, 0);

    const result = await closeCurrentShift(cashCents + 300, START + 61 * MINUTE);

    expect(result).toMatchObject({ ok: true, balance: { needsAudit: false } });
  });

  it('keeps the saved rules and queues them for the cloud', async () => {
    const changed = {
      creditLimitCents: 0,
      auditThresholdCents: 300,
      cleaningThresholdHours: 100,
      thermalPasteThresholdHours: 400,
    };

    await saveConfiguration({ settings: changed, rates: [] });
    await saveConfiguration({ settings: { ...changed, auditThresholdCents: 350 }, rates: [] });

    await expect(getSettings()).resolves.toEqual({ ...changed, auditThresholdCents: 350 });
    expect(SYNC_TABLES).toContain('settings');
    const pending = await getPendingRecords('settings');
    expect(pending).toHaveLength(4);
    expect(pending).toContainEqual(
      expect.objectContaining({ key: 'audit_threshold_cents', value: 350 }),
    );
  });
});
