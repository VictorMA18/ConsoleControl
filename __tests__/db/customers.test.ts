import { db } from '../../src/db/client';
import { linkUnassignedCredit } from '../../src/db/repositories/customerRepository';
import { getEquipment } from '../../src/db/repositories/healthRepository';
import { getPendingRecords } from '../../src/db/repositories/syncRepository';
import { customers, payments } from '../../src/db/schema';
import { seedDatabase } from '../../src/db/seed';
import {
  getCustomerDetail,
  listCustomers,
  registerDebtPayment,
} from '../../src/services/customerService';
import { registerPayment } from '../../src/services/paymentService';
import { endSessionForPayment, startSession } from '../../src/services/sessionService';
import {
  closeCurrentShift,
  getShiftDetail,
  getShiftOverview,
  listClosedShifts,
} from '../../src/services/shiftService';
import { SYNC_TABLES } from '../../src/sync/types';

jest.mock('expo-sqlite', () => jest.requireActual('../../jest/expoSqliteMock'));
const mockUuid = jest.fn();
jest.mock('expo-crypto', () => ({ randomUUID: () => mockUuid() }));

let nextId = 0;
const sequentialId = () => `00000000-0000-4000-8000-${String((nextId += 1)).padStart(12, '0')}`;

const START = 1_760_000_000_000;
const MINUTE = 60_000;

// A free session on a PS5 played for `minutes`, left waiting for payment.
async function pendingSession(minutes: number) {
  const console = (await getEquipment()).find(
    (c) => c.consoleType === 'ps5' && c.status === 'disponible',
  )!;
  const started = await startSession(
    { consoleId: console.id, controllerCount: 1, mode: 'libre' },
    START,
  );
  if (!started.ok) {
    throw new Error(started.message);
  }
  const ended = await endSessionForPayment(started.session.id, START + minutes * MINUTE);
  if (!ended.ok) {
    throw new Error(ended.message);
  }
  return { sessionId: ended.session.id, totalCents: ended.session.totalCents };
}

const onCredit = (sessionId: string, amountCents: number, customerName?: string) =>
  registerPayment({
    sessionId,
    payments: [{ method: 'fiado', amountCents, customerName }],
  });

const juan = async () => (await listCustomers()).find((c) => c.name === 'Juan Pérez')!;

describe('accounts receivable (HU-011)', () => {
  beforeAll(() => {
    mockUuid.mockImplementation(sequentialId);
    jest.requireMock<{ migrate: () => void }>('expo-sqlite').migrate();
    seedDatabase(db);
  });

  it('needs the customer to charge on credit', async () => {
    const { sessionId, totalCents } = await pendingSession(12);

    await expect(onCredit(sessionId, totalCents)).resolves.toMatchObject({
      ok: false,
      reason: 'datos_invalidos',
    });
    await expect(onCredit(sessionId, totalCents, 'Juan Pérez')).resolves.toMatchObject({
      ok: true,
    });
    await expect(juan()).resolves.toMatchObject({ balanceCents: totalCents });
  });

  it('adds to the same customer ignoring case and accents', async () => {
    const before = (await juan()).balanceCents;
    const { sessionId, totalCents } = await pendingSession(6);

    await expect(onCredit(sessionId, totalCents, '  juan   PEREZ ')).resolves.toMatchObject({
      ok: true,
    });

    expect(await listCustomers()).toHaveLength(1);
    expect((await juan()).balanceCents).toBe(before + totalCents);
  });

  it('rejects credit above the limit and writes nothing (RN-07)', async () => {
    const before = (await juan()).balanceCents;
    const { sessionId, totalCents } = await pendingSession(60);

    await expect(onCredit(sessionId, totalCents, 'Juan Pérez')).resolves.toMatchObject({
      ok: false,
      reason: 'limite_de_credito',
    });

    expect((await juan()).balanceCents).toBe(before);
    await expect(
      registerPayment({ sessionId, payments: [{ method: 'efectivo', amountCents: totalCents }] }),
    ).resolves.toMatchObject({ ok: true });
  });

  it('a partial payment lowers the balance and enters the open shift by its method', async () => {
    const { id, balanceCents } = await juan();

    await expect(
      registerDebtPayment({ customerId: id, method: 'yape', amountCents: 100 }),
    ).resolves.toEqual({ ok: true, balanceCents: balanceCents - 100 });

    const overview = await getShiftOverview();
    expect(overview.customerPayments).toMatchObject([
      { method: 'yape', amountCents: 100, shiftId: overview.shift!.id },
    ]);
  });

  it('rejects a payment above the balance', async () => {
    const { id, balanceCents } = await juan();

    await expect(
      registerDebtPayment({ customerId: id, method: 'efectivo', amountCents: balanceCents + 1 }),
    ).resolves.toMatchObject({ ok: false, reason: 'datos_invalidos' });

    expect((await juan()).balanceCents).toBe(balanceCents);
  });

  it('opens a new shift when the last one is closed and adds the cash to its closing (RN-05)', async () => {
    await closeCurrentShift(0);
    const { id, balanceCents } = await juan();

    await registerDebtPayment({ customerId: id, method: 'efectivo', amountCents: balanceCents });

    expect((await juan()).balanceCents).toBe(0);
    await expect(closeCurrentShift(balanceCents)).resolves.toMatchObject({
      ok: true,
      balance: { cashCents: balanceCents, status: 'conforme' },
    });
  });

  it('shows the charges and debt payments of a closed shift', async () => {
    const shifts = await listClosedShifts();
    const details = await Promise.all(shifts.map((shift) => getShiftDetail(shift.id)));
    const sales = details.flatMap((d) => d!.payments);
    const debtPayments = details.flatMap((d) => d!.customerPayments);

    expect(sales.find((p) => p.method === 'fiado')).toMatchObject({
      customerName: 'Juan Pérez',
      consoleName: expect.stringContaining('MAQ'),
    });
    expect(debtPayments.map((p) => p.customerName)).toEqual(['Juan Pérez', 'Juan Pérez']);
    await expect(getShiftDetail('missing')).resolves.toBeNull();
  });

  it('shows the debts and payments of a customer', async () => {
    const detail = await getCustomerDetail((await juan()).id);

    expect(detail).toMatchObject({ name: 'Juan Pérez', balanceCents: 0 });
    expect(detail!.debts).toHaveLength(2);
    expect(detail!.payments).toHaveLength(2);
  });

  it('links earlier credit that only had a name', async () => {
    const [sample] = db.select().from(payments).all();
    for (const [id, customerName] of [
      ['legacy-1', 'Ána'],
      ['legacy-2', 'ana'],
      ['legacy-3', null],
    ] as const) {
      db.insert(payments)
        .values({
          ...sample!,
          id,
          method: 'fiado',
          amountCents: 50,
          customerName,
          customerId: null,
        })
        .run();
    }

    linkUnassignedCredit(db);
    linkUnassignedCredit(db);

    expect(db.select().from(customers).all()).toHaveLength(2);
    expect((await listCustomers()).find((c) => c.name === 'Ána')!.balanceCents).toBe(100);
  });

  it('backs up customers before the payments that reference them', async () => {
    const position = (table: (typeof SYNC_TABLES)[number]) => SYNC_TABLES.indexOf(table);

    expect(position('customers')).toBeLessThan(position('payments'));
    expect(position('customer_payments')).toBeGreaterThan(position('customers'));
    expect(position('customer_payments')).toBeGreaterThan(position('shifts'));
    expect((await getPendingRecords('customers')).length).toBeGreaterThan(0);
    expect((await getPendingRecords('customer_payments')).length).toBeGreaterThan(0);
  });
});
