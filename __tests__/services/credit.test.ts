import { calculateBalance } from '../../src/services/balance';
import { applyPayment, canTakeCredit, getCustomerBalance } from '../../src/services/credit';

describe('customer credit (HU-011)', () => {
  it('the balance is the credit sales minus the payments', () => {
    expect(
      getCustomerBalance([{ amountCents: 300 }, { amountCents: 200 }], [{ amountCents: 150 }]),
    ).toBe(350);
  });

  it('a partial payment lowers the balance and a full one leaves it at zero', () => {
    expect(applyPayment(500, 200)).toEqual({ ok: true, balanceCents: 300 });
    expect(applyPayment(500, 500)).toEqual({ ok: true, balanceCents: 0 });
  });

  it('rejects a payment above the balance or not positive', () => {
    expect(applyPayment(500, 501)).toEqual({ ok: false });
    expect(applyPayment(500, 0)).toEqual({ ok: false });
    expect(applyPayment(500, 1.5)).toEqual({ ok: false });
  });

  it('restricts new credit that would exceed the limit (RN-07)', () => {
    expect(canTakeCredit(300, 200, 500)).toBe(true);
    expect(canTakeCredit(300, 201, 500)).toBe(false);
    expect(canTakeCredit(0, 1, 0)).toBe(false);
  });

  it('a cash payment of a debt is part of the expected cash of the shift', () => {
    const sales = [{ method: 'efectivo', amountCents: 1000 }] as const;
    const debtPayments = [{ method: 'efectivo', amountCents: 300 }] as const;

    expect(calculateBalance([...sales, ...debtPayments], 1300)).toMatchObject({
      cashCents: 1300,
      status: 'conforme',
    });
  });
});
