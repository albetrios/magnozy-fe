import { describe, expect, it } from 'vitest';

import { SEEDED_PLANS, subscriptionFixture } from './billing-plan.fixtures.ts';
import { firstPlanPreview, toPlanChangePreview } from './plan-change-preview.ts';
import { sortPlansForComparison } from './plan-comparison.ts';
import {
  optionStatus,
  planOptions,
  planPick,
  planSticker,
  planTags,
} from './plan-rows.ts';

const SORTED = sortPlansForComparison(SEEDED_PLANS);
const [FREE, STARTER, GROWTH, PRO] = SORTED as [
  (typeof SORTED)[0],
  (typeof SORTED)[0],
  (typeof SORTED)[0],
  (typeof SORTED)[0],
];
const monthly = (plan: typeof FREE) => planOptions(plan)[0]!;
const yearly = (plan: typeof FREE) => planOptions(plan)[1]!;

describe('planOptions', () => {
  it('gives Free one price and a paid plan its monthly and yearly-per-month prices', () => {
    expect(planOptions(FREE)).toHaveLength(1);
    expect(planOptions(STARTER)).toEqual([
      expect.objectContaining({
        cycle: 'monthly',
        monthlyCents: 1000,
        periodCents: 1000,
      }),
      expect.objectContaining({
        cycle: 'yearly',
        monthlyCents: 833,
        periodCents: 10000,
        savingsPercent: 17,
      }),
    ]);
  });

  it('offers no yearly price a plan does not have', () => {
    expect(planOptions({ ...STARTER, priceYearly: null })).toHaveLength(1);
  });
});

describe('optionStatus', () => {
  it('marks Free current with no subscription, and dearer plans as upgrades', () => {
    const args = { current: FREE, subscription: null };
    expect(optionStatus({ ...args, plan: FREE, option: monthly(FREE) }).kind).toBe(
      'current',
    );
    expect(optionStatus({ ...args, plan: GROWTH, option: yearly(GROWTH) }).kind).toBe(
      'upgrade',
    );
  });

  it('marks only the cycle in force current, and a cheaper plan a choice', () => {
    const args = {
      current: GROWTH,
      subscription: subscriptionFixture({ planId: 'pln_growth' }),
    };
    expect(optionStatus({ ...args, plan: GROWTH, option: monthly(GROWTH) }).kind).toBe(
      'current',
    );
    expect(optionStatus({ ...args, plan: GROWTH, option: yearly(GROWTH) }).kind).toBe(
      'choose',
    );
    expect(optionStatus({ ...args, plan: STARTER, option: monthly(STARTER) }).kind).toBe(
      'choose',
    );
  });

  it('reads a plan set to end as ending, and Free as starting on that day', () => {
    const subscription = subscriptionFixture({
      planId: 'pln_growth',
      cancelAtPeriodEnd: true,
    });
    const args = { current: GROWTH, subscription };
    expect(optionStatus({ ...args, plan: GROWTH, option: monthly(GROWTH) })).toEqual({
      kind: 'ending',
      date: subscription.currentPeriodEnd,
    });
    expect(optionStatus({ ...args, plan: FREE, option: monthly(FREE) })).toEqual({
      kind: 'starting',
      date: subscription.currentPeriodEnd,
    });
  });
});

describe('planPick', () => {
  const paid = subscriptionFixture({ planId: 'pln_growth' });

  it('does nothing on Free when there is no paid plan to leave', () => {
    expect(
      planPick({ plan: FREE, option: monthly(FREE), current: FREE, subscription: null }),
    ).toEqual({ kind: 'none' });
  });

  it('asks to cancel when Free is picked from a paid plan — but not once it is ending', () => {
    const args = { plan: FREE, option: monthly(FREE), current: GROWTH };
    expect(planPick({ ...args, subscription: paid }).kind).toBe('cancel');
    expect(
      planPick({ ...args, subscription: { ...paid, cancelAtPeriodEnd: true } }).kind,
    ).toBe('none');
  });

  it('keeps a plan set to end, and does nothing on the price in force', () => {
    const args = { plan: GROWTH, option: monthly(GROWTH), current: GROWTH };
    expect(planPick({ ...args, subscription: paid }).kind).toBe('none');
    expect(
      planPick({ ...args, subscription: { ...paid, cancelAtPeriodEnd: true } }).kind,
    ).toBe('keep');
  });

  it('confirms an upgrade, a switch down and a change of cycle', () => {
    expect(
      planPick({ plan: PRO, option: monthly(PRO), current: GROWTH, subscription: paid }),
    ).toEqual({ kind: 'confirm', move: 'upgrade', planId: 'pln_pro', cycle: 'monthly' });
    expect(
      planPick({
        plan: STARTER,
        option: monthly(STARTER),
        current: GROWTH,
        subscription: paid,
      }),
    ).toMatchObject({ move: 'switch' });
    expect(
      planPick({
        plan: GROWTH,
        option: yearly(GROWTH),
        current: GROWTH,
        subscription: paid,
      }),
    ).toEqual({ kind: 'confirm', move: 'cycle', planId: 'pln_growth', cycle: 'yearly' });
    // No subscription: any paid plan is a step up from Free.
    expect(
      planPick({
        plan: STARTER,
        option: yearly(STARTER),
        current: FREE,
        subscription: null,
      }),
    ).toMatchObject({ move: 'upgrade', cycle: 'yearly' });
  });
});

describe('planTags and planSticker', () => {
  it('lists the first plan on its own, and each later one on the plan below it', () => {
    expect(planTags(SORTED, 0)).toEqual([{ kind: 'seats', seats: 1 }]);
    expect(planTags(SORTED, 1)).toEqual([
      { kind: 'everythingIn', plan: 'Free' },
      { kind: 'seats', seats: 5 },
      expect.objectContaining({ kind: 'feature' }),
    ]);
    expect(planTags(SORTED, 9)).toEqual([]);
  });

  it('gives each rank the design sticker, the last reused beyond the fourth', () => {
    expect(planSticker(0).tone).toBe(0);
    expect(planSticker(1).tone).toBe(3);
    expect(planSticker(2).tone).toBe(2);
    expect(planSticker(7)).toBe(planSticker(3));
  });
});

describe('plan change preview', () => {
  it('charges a first plan its price today', () => {
    expect(firstPlanPreview(3000)).toEqual({ dueTodayCents: 3000 });
  });

  it("reads magnozy-be's preview: an amount due now, or the next invoice when it is zero", () => {
    const base = {
      planId: 'pln_growth',
      billingCycle: 'yearly' as const,
      currency: 'usd',
      direction: 'up' as const,
      takesEffect: 'now' as const,
      takesEffectAt: '2026-11-01T00:00:00.000Z',
      recurringCents: 30000,
    };
    expect(toPlanChangePreview({ ...base, amountDueNowCents: 21250 })).toEqual({
      dueTodayCents: 21250,
    });
    expect(toPlanChangePreview({ ...base, amountDueNowCents: 0 })).toEqual({
      dueTodayCents: null,
    });
  });
});
