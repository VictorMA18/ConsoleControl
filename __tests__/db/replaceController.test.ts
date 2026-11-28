import { db } from '../../src/db/client';
import { getEquipment, setControllerStatus } from '../../src/db/repositories/healthRepository';
import { registerPayments } from '../../src/db/repositories/paymentRepository';
import {
  endSession,
  getSessionById,
  openSession,
} from '../../src/db/repositories/sessionRepository';
import { getPendingRecords } from '../../src/db/repositories/syncRepository';
import { sessionEvents } from '../../src/db/schema';
import { seedDatabase } from '../../src/db/seed';
import { listSessionControllers, replaceController } from '../../src/services/controllerService';
import { calculateSettlement } from '../../src/services/settlement';
import { SYNC_TABLES } from '../../src/sync/types';

jest.mock('expo-sqlite', () => jest.requireActual('../../jest/expoSqliteMock'));
const mockUuid = jest.fn();
jest.mock('expo-crypto', () => ({ randomUUID: () => mockUuid() }));

let nextId = 0;
const sequentialId = () => `00000000-0000-4000-8000-${String((nextId += 1)).padStart(12, '0')}`;

const START = 1_760_000_000_000;
const MINUTE = 60_000;
const rates = [
  { blockMinutes: 15, priceCents: 250, extraControllerCents: 150 },
  { blockMinutes: 60, priceCents: 1000, extraControllerCents: 450 },
];

const events = () => db.select().from(sessionEvents).all();
const controllersOf = async (consoleId: string) =>
  (await getEquipment()).find((c) => c.id === consoleId)!.controllers;
const statusOf = async (id: string) =>
  (await getEquipment()).flatMap((c) => c.controllers).find((c) => c.id === id)!.status;

// A console with a session running on two controllers and at least two free ones, plus another
// console to test the "same console" rule.
async function setUp() {
  const equipment = await getEquipment();
  const target = equipment.find((c) => c.status === 'disponible' && c.controllers.length >= 4)!;
  const other = equipment.find((c) => c.id !== target.id && c.controllers.length > 0)!;
  const session = await openSession(
    {
      consoleId: target.id,
      controllerCount: 2,
      mode: 'fijo_60',
      durationMs: 60 * MINUTE,
      totalCents: 1450,
      rateSnapshot: rates,
    },
    START,
  );
  const lent = (await controllersOf(target.id)).filter((c) => c.status === 'en_uso');
  const free = (await controllersOf(target.id)).filter((c) => c.status === 'operativo');
  return { session, target, other, lent, free };
}

type Setup = Awaited<ReturnType<typeof setUp>>;

describe('controller replacement during a session (HU-015)', () => {
  let ctx: Setup;

  beforeAll(async () => {
    mockUuid.mockImplementation(sequentialId);
    jest.requireMock<{ migrate: () => void }>('expo-sqlite').migrate();
    seedDatabase(db);
    ctx = await setUp();
  });

  it('lists the controllers lent to the session and the free ones of its console', async () => {
    const result = await listSessionControllers(ctx.session.id);

    expect(result.inUse.map((c) => c.id)).toEqual(ctx.lent.map((c) => c.id));
    expect(result.available.map((c) => c.id)).toEqual(ctx.free.map((c) => c.id));
  });

  it('rejects a new controller that is not operational and changes nothing', async () => {
    const [spare, broken] = ctx.free;
    for (const status of ['mantenimiento', 'averiado'] as const) {
      await setControllerStatus(broken!.id, status);

      const result = await replaceController(ctx.session.id, ctx.lent[0]!.id, broken!.id);

      expect(result).toMatchObject({ ok: false, reason: 'mando_no_disponible' });
      expect(await statusOf(broken!.id)).toBe(status);
    }
    await setControllerStatus(broken!.id, 'operativo');
    expect(await statusOf(ctx.lent[0]!.id)).toBe('en_uso');
    expect(await statusOf(spare!.id)).toBe('operativo');
    expect(events()).toHaveLength(0);
  });

  it('rejects a new controller that is already in use', async () => {
    const result = await replaceController(ctx.session.id, ctx.lent[0]!.id, ctx.lent[1]!.id);

    expect(result).toMatchObject({ ok: false, reason: 'mando_no_disponible' });
    expect(await statusOf(ctx.lent[0]!.id)).toBe('en_uso');
    expect(events()).toHaveLength(0);
  });

  it('rejects a new controller from another console', async () => {
    const foreign = ctx.other.controllers[0]!;

    const result = await replaceController(ctx.session.id, ctx.lent[0]!.id, foreign.id);

    expect(result).toMatchObject({ ok: false, reason: 'mando_no_disponible' });
    expect(await statusOf(foreign.id)).toBe('operativo');
    expect(await statusOf(ctx.lent[0]!.id)).toBe('en_uso');
    expect(events()).toHaveLength(0);
  });

  it('rejects an old controller that is not lent to the session', async () => {
    const [spare, second] = ctx.free;

    const result = await replaceController(ctx.session.id, second!.id, spare!.id);

    expect(result).toMatchObject({ ok: false, reason: 'mando_no_asignado' });
    expect(await statusOf(second!.id)).toBe('operativo');
    expect(await statusOf(spare!.id)).toBe('operativo');
    expect(events()).toHaveLength(0);
  });

  it('rejects an unknown session', async () => {
    const result = await replaceController('missing', ctx.lent[0]!.id, ctx.free[0]!.id);

    expect(result).toMatchObject({ ok: false, reason: 'sesion_no_activa' });
    expect(events()).toHaveLength(0);
  });

  it('changes nothing when recording the event fails (one transaction)', async () => {
    const [first, second] = ctx.free;
    mockUuid.mockReturnValue('00000000-0000-4000-8000-ffffffffffff');
    await replaceController(ctx.session.id, ctx.lent[1]!.id, second!.id);
    const before = events();

    // The same event id again: the insert fails after both controllers were updated.
    await expect(replaceController(ctx.session.id, ctx.lent[0]!.id, first!.id)).rejects.toThrow();

    expect(await statusOf(ctx.lent[0]!.id)).toBe('en_uso');
    expect(await statusOf(first!.id)).toBe('operativo');
    expect(events()).toEqual(before);
    mockUuid.mockImplementation(sequentialId);
  });

  it('marks the old one as broken, lends the new one and records the event', async () => {
    const spare = ctx.free[0]!;
    const before = events().length;

    // Past the end of the fixed time ("Tiempo cumplido") the session is still active.
    const result = await replaceController(
      ctx.session.id,
      ctx.lent[0]!.id,
      spare.id,
      START + 90 * MINUTE,
    );

    expect(result).toEqual({ ok: true });
    expect(await statusOf(ctx.lent[0]!.id)).toBe('averiado');
    expect(await statusOf(spare.id)).toBe('en_uso');
    expect(events()).toHaveLength(before + 1);
    expect(events()).toContainEqual(
      expect.objectContaining({
        sessionId: ctx.session.id,
        type: 'sustitucion_mando',
        oldControllerId: ctx.lent[0]!.id,
        newControllerId: spare.id,
        occurredAt: START + 90 * MINUTE,
        syncStatus: 'pendiente',
      }),
    );
  });

  it('does not touch the elapsed time, the controller count or the amount', async () => {
    const session = (await getSessionById(ctx.session.id))!;

    expect(session).toEqual(ctx.session);
    const settle = (row: typeof session) =>
      calculateSettlement({
        consoleType: ctx.target.consoleType,
        controllerCount: row.controllerCount,
        durationMs: row.durationMs,
        startedAt: row.startedAt,
        endedAt: START + 90 * MINUTE,
        rates: row.rateSnapshot,
      });
    expect(settle(session)).toEqual(settle(ctx.session));
  });

  it('backs up the events after the sessions and controllers they reference', async () => {
    const position = (table: (typeof SYNC_TABLES)[number]) => SYNC_TABLES.indexOf(table);
    expect(position('session_events')).toBeGreaterThan(position('sessions'));
    expect(position('session_events')).toBeGreaterThan(position('controllers'));

    const [record] = await getPendingRecords('session_events');
    expect(record).toMatchObject({
      session_id: ctx.session.id,
      type: 'sustitucion_mando',
      old_controller_id: expect.any(String),
      new_controller_id: expect.any(String),
    });
  });

  it('rejects a finished session, and payment keeps the broken controller broken', async () => {
    await endSession(
      ctx.session.id,
      { playedMinutes: 90, chargedMinutes: 90, penaltyCents: 0, totalCents: 2000 },
      START + 90 * MINUTE,
    );
    const lent = (await controllersOf(ctx.target.id)).filter((c) => c.status === 'en_uso');
    const free = (await controllersOf(ctx.target.id)).filter((c) => c.status === 'operativo');
    const count = events().length;

    const result = await replaceController(ctx.session.id, lent[0]!.id, free[0]?.id ?? 'none');

    expect(result).toMatchObject({ ok: false, reason: 'sesion_no_activa' });
    expect(events()).toHaveLength(count);

    await registerPayments(ctx.session.id, [{ method: 'efectivo', amountCents: 2000 }]);

    expect(await statusOf(ctx.lent[0]!.id)).toBe('averiado');
    expect(await statusOf(ctx.free[0]!.id)).toBe('operativo');
    expect(events()).toHaveLength(count);
  });
});
