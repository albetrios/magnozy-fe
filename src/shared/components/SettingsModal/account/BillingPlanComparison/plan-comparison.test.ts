import { describe, expect, it } from 'vitest';

import type { BillingPlan } from '@/shared/api/billing-contracts.ts';

import { subscriptionFixture } from './billing-plan.fixtures.ts';
import {
  currentPlanOf,
  freePlanOf,
  isFreePlan,
  nextPlanUp,
  planAudience,
  planCardAction,
  readPlanFeature,
  seatsOverLimit,
  sortPlansForComparison,
  subscriptionNoticeKind,
  wholeAmountOptions,
} from './plan-comparison.ts';

function plan(overrides: Partial<BillingPlan> & Pick<BillingPlan, 'id'>): BillingPlan {
  return {
    name: overrides.id,
    description: null,
    priceMonthly: 0,
    priceYearly: null,
    currency: 'usd',
    isActive: true,
    seatLimit: 1,
    features: {},
    ...overrides,
  };
}

/** The four tiers magnozy-be seeds (`plan.reference.seed.ts`). */
const FREE = plan({
  id: 'pln_free',
  name: 'Free',
  seatLimit: 1,
  features: { priority_support: false, audit_log: false, sso: false },
});
const STARTER = plan({
  id: 'pln_starter',
  name: 'Starter',
  priceMonthly: 1000,
  priceYearly: 10000,
  seatLimit: 5,
  features: { priority_support: false, audit_log: true, sso: false },
});
const GROWTH = plan({
  id: 'pln_growth',
  name: 'Growth',
  priceMonthly: 3000,
  priceYearly: 30000,
  seatLimit: 15,
  features: { priority_support: false, audit_log: true, sso: false },
});
const PRO = plan({
  id: 'pln_pro',
  name: 'Pro',
  priceMonthly: 9900,
  priceYearly: 99000,
  seatLimit: 25,
  features: { priority_support: true, audit_log: true, sso: true },
});
const CATALOG = [FREE, STARTER, GROWTH, PRO];

describe('readPlanFeature', () => {
  it('reads true as included and false, absent, 0 and empty text as not', () => {
    const features = { a: true, b: false, c: 0, d: '' };
    expect(readPlanFeature(features, 'a')).toEqual({ kind: 'included' });
    for (const key of ['b', 'c', 'd', 'missing']) {
      expect(readPlanFeature(features, key)).toEqual({ kind: 'excluded' });
    }
  });

  it('keeps a number or text as the value', () => {
    expect(readPlanFeature({ branches: 3 }, 'branches')).toEqual({
      kind: 'value',
      value: 3,
    });
    expect(readPlanFeature({ tier: 'gold' }, 'tier')).toEqual({
      kind: 'value',
      value: 'gold',
    });
  });
});

describe('sortPlansForComparison', () => {
  it('puts the cheapest first and keeps the API order on a tie', () => {
    const twin = plan({ id: 'pln_twin', priceMonthly: 1000 });
    expect(
      sortPlansForComparison([PRO, STARTER, FREE, twin, GROWTH]).map((p) => p.id),
    ).toEqual(['pln_free', 'pln_starter', 'pln_twin', 'pln_growth', 'pln_pro']);
  });

  it('never reorders its input', () => {
    const input = [PRO, FREE];
    sortPlansForComparison(input);
    expect(input).toEqual([PRO, FREE]);
  });
});

describe('planAudience', () => {
  it('reads who the plan is for from its seats', () => {
    expect(planAudience(1)).toEqual({ kind: 'solo' });
    expect(planAudience(0)).toEqual({ kind: 'solo' });
    expect(planAudience(5)).toEqual({ kind: 'team', seats: 5 });
    expect(planAudience(null)).toEqual({ kind: 'any' });
  });
});

describe('wholeAmountOptions', () => {
  it('drops the decimals of a whole amount only', () => {
    expect(wholeAmountOptions(1000)).toEqual({
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    expect(wholeAmountOptions(833)).toBeUndefined();
  });
});

describe('the plan in force', () => {
  it('reads a plan as Free only when it costs nothing on either cycle', () => {
    expect(isFreePlan(FREE)).toBe(true);
    expect(isFreePlan({ ...FREE, priceYearly: 0 })).toBe(true);
    expect(isFreePlan(STARTER)).toBe(false);
    expect(isFreePlan({ ...FREE, priceYearly: 5000 })).toBe(false);
  });

  it('finds Free as the cheapest plan, or none when everything has a price', () => {
    expect(freePlanOf(CATALOG)).toBe(FREE);
    expect(freePlanOf([STARTER, PRO])).toBeNull();
    expect(freePlanOf([])).toBeNull();
  });

  it('is the subscribed plan, or Free when there is no subscription', () => {
    expect(currentPlanOf({ sorted: CATALOG, subscriptionPlanId: 'pln_growth' })).toBe(
      GROWTH,
    );
    expect(currentPlanOf({ sorted: CATALOG, subscriptionPlanId: null })).toBe(FREE);
    expect(
      currentPlanOf({ sorted: [STARTER, PRO], subscriptionPlanId: null }),
    ).toBeNull();
    // A subscription on a plan no longer offered is not silently read as Free.
    expect(
      currentPlanOf({ sorted: CATALOG, subscriptionPlanId: 'pln_retired' }),
    ).toBeNull();
  });

  it('steps up to the next dearer plan, and none from the top or from nothing', () => {
    expect(nextPlanUp({ sorted: CATALOG, current: FREE })).toBe(STARTER);
    expect(nextPlanUp({ sorted: CATALOG, current: GROWTH })).toBe(PRO);
    expect(nextPlanUp({ sorted: CATALOG, current: PRO })).toBeNull();
    expect(nextPlanUp({ sorted: CATALOG, current: null })).toBeNull();
  });
});

describe('seatsOverLimit', () => {
  it('counts the members a plan cannot seat, never below zero', () => {
    expect(seatsOverLimit({ seatsUsed: 9, seatLimit: 5 })).toBe(4);
    expect(seatsOverLimit({ seatsUsed: 3, seatLimit: 5 })).toBe(0);
    expect(seatsOverLimit({ seatsUsed: 40, seatLimit: null })).toBe(0);
  });
});

describe('planCardAction', () => {
  const subscription = subscriptionFixture({ planId: 'pln_growth' });

  it('marks the plan in force as current, for anyone', () => {
    expect(
      planCardAction({ plan: GROWTH, current: GROWTH, subscription, canManage: false }),
    ).toEqual({ kind: 'current' });
  });

  it('offers nothing else to a member who may not manage billing', () => {
    expect(
      planCardAction({ plan: PRO, current: GROWTH, subscription, canManage: false }),
    ).toEqual({ kind: 'none' });
  });

  it('upgrades to a dearer plan and switches to a cheaper one', () => {
    const at = (plan: BillingPlan) =>
      planCardAction({ plan, current: GROWTH, subscription, canManage: true });
    expect(at(PRO)).toEqual({ kind: 'upgrade' });
    expect(at(STARTER)).toEqual({ kind: 'switch' });
    expect(at(FREE)).toEqual({ kind: 'switch' });
  });

  it('reads Free as "Free from <date>" once the paid plan is set to end', () => {
    expect(
      planCardAction({
        plan: FREE,
        current: GROWTH,
        subscription: { ...subscription, cancelAtPeriodEnd: true },
        canManage: true,
      }),
    ).toEqual({ kind: 'freeFrom', date: subscription.currentPeriodEnd });
  });

  it('upgrades off Free with no subscription, and chooses when there is no plan at all', () => {
    expect(
      planCardAction({
        plan: STARTER,
        current: FREE,
        subscription: null,
        canManage: true,
      }),
    ).toEqual({ kind: 'upgrade' });
    expect(
      planCardAction({
        plan: STARTER,
        current: null,
        subscription: null,
        canManage: true,
      }),
    ).toEqual({ kind: 'choose' });
  });
});

describe('subscriptionNoticeKind', () => {
  it('has nothing to say on Free', () => {
    expect(subscriptionNoticeKind(null)).toBeNull();
  });

  it('says a plan set to end ends, whatever else its state', () => {
    expect(subscriptionNoticeKind(subscriptionFixture({ cancelAtPeriodEnd: true }))).toBe(
      'ends',
    );
    expect(
      subscriptionNoticeKind(
        subscriptionFixture({ cancelAtPeriodEnd: true, status: 'trialing' }),
      ),
    ).toBe('ends');
  });

  it.each([
    ['active', 'renews'],
    ['trialing', 'trial'],
    ['past_due', 'pastDue'],
    ['unpaid', 'pastDue'],
    ['incomplete', 'incomplete'],
    ['canceled', null],
    ['incomplete_expired', null],
    ['paused', null],
  ] as const)('reads %s as %s', (status, kind) => {
    expect(subscriptionNoticeKind(subscriptionFixture({ status }))).toBe(kind);
  });
});
