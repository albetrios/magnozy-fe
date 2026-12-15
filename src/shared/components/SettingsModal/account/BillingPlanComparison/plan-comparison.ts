import type {
  BillingPlan,
  BillingPlanFeatures,
  BillingSubscription,
} from '@/shared/api/billing-contracts.ts';

import { BILLING_PLAN_KEYS } from './billing-plan.constants.ts';

const FEATURE_KEYS = BILLING_PLAN_KEYS.features;

/**
 * A capability the comparison knows how to name: the wire key magnozy-be sends in a
 * plan's `features` map, and the i18n keys of its label and one-line explanation.
 */
export interface PlanFeatureDefinition {
  key: string;
  label: string;
  hint: string;
}

/**
 * The capabilities the comparison shows, in display order. magnozy-be's `features`
 * map is open (`plan.types.ts`: "only the seed and the frontend agree on keys"), so a
 * key missing here is skipped rather than shown raw — adding one is a row here plus
 * its two strings in every locale.
 */
export const PLAN_FEATURE_CATALOG: readonly PlanFeatureDefinition[] = [
  { key: 'audit_log', label: FEATURE_KEYS.auditLog, hint: FEATURE_KEYS.auditLogHint },
  { key: 'sso', label: FEATURE_KEYS.sso, hint: FEATURE_KEYS.ssoHint },
  {
    key: 'priority_support',
    label: FEATURE_KEYS.prioritySupport,
    hint: FEATURE_KEYS.prioritySupportHint,
  },
];

/** What a plan gives for one capability: included, not, or a value (a limit, a tier). */
export type PlanFeatureValue =
  { kind: 'included' } | { kind: 'excluded' } | { kind: 'value'; value: number | string };

/**
 * Reads one capability off a plan's map. `true` is included; `false`, a missing key,
 * `0` and an empty text are not; any other number or text is shown as the value.
 */
export function readPlanFeature(
  features: BillingPlanFeatures,
  key: string,
): PlanFeatureValue {
  const value = features[key];
  if (value === true) return { kind: 'included' };
  if (value === undefined || value === false || value === 0 || value === '') {
    return { kind: 'excluded' };
  }
  return { kind: 'value', value };
}

/** Plans cheapest first, so each tier can build on the one before it; ties keep the API order. */
export function sortPlansForComparison(plans: readonly BillingPlan[]): BillingPlan[] {
  return [...plans].sort((a, b) => a.priceMonthly - b.priceMonthly);
}

/** Who a plan is for, read from its seat allowance (`null` = unlimited). */
export type PlanAudience =
  { kind: 'solo' } | { kind: 'team'; seats: number } | { kind: 'any' };

/** The tagline's audience when the plan carries no description of its own. */
export function planAudience(seatLimit: number | null): PlanAudience {
  if (seatLimit === null) return { kind: 'any' };
  if (seatLimit <= 1) return { kind: 'solo' };
  return { kind: 'team', seats: seatLimit };
}

/** One line of a card's checklist. */
export type PlanHighlight =
  | { kind: 'seats'; seats: number | null }
  | { kind: 'feature'; feature: PlanFeatureDefinition; value: PlanFeatureValue };

/**
 * Currency options for a large price figure: whole amounts drop their `.00` ($10,
 * not $10.00); anything else keeps the currency's own decimals ($8.33).
 */
export function wholeAmountOptions(cents: number): Intl.NumberFormatOptions | undefined {
  return cents % 100 === 0
    ? { minimumFractionDigits: 0, maximumFractionDigits: 0 }
    : undefined;
}

/** A plan that costs nothing on either cycle. */
export function isFreePlan(plan: BillingPlan): boolean {
  return plan.priceMonthly <= 0 && (plan.priceYearly ?? 0) <= 0;
}

/**
 * The plan a workspace without a paid subscription is on: the cheapest active plan, when it
 * costs nothing — magnozy-be's own reading (it holds such a workspace to that plan's seats,
 * `findFreePlanSeatCeiling`). `null` when the cheapest plan has a price.
 */
export function freePlanOf(sorted: readonly BillingPlan[]): BillingPlan | null {
  const cheapest = sorted[0];
  return cheapest && isFreePlan(cheapest) ? cheapest : null;
}

/** The plan the workspace is on: its subscription's, else Free. */
export function currentPlanOf({
  sorted,
  subscriptionPlanId,
}: {
  sorted: readonly BillingPlan[];
  subscriptionPlanId: string | null;
}): BillingPlan | null {
  if (subscriptionPlanId !== null) {
    return sorted.find((plan) => plan.id === subscriptionPlanId) ?? null;
  }
  return freePlanOf(sorted);
}

/** The plan right above the current one by price — "Next step up" and the upgrade shortcut. */
export function nextPlanUp({
  sorted,
  current,
}: {
  sorted: readonly BillingPlan[];
  current: BillingPlan | null;
}): BillingPlan | null {
  if (!current) return null;
  return sorted.find((plan) => plan.priceMonthly > current.priceMonthly) ?? null;
}

/**
 * How many taken seats a plan cannot hold — an upper bound on the members magnozy-be suspends,
 * the most recently joined first and never an owner (`suspendExcessActiveMembersToFitCeiling`).
 * `seats_used` counts pending invitations too and the suspension only active members, so the
 * confirm says "up to". `0` when the plan has no limit or room for everyone.
 */
export function seatsOverLimit({
  seatsUsed,
  seatLimit,
}: {
  seatsUsed: number;
  seatLimit: number | null;
}): number {
  if (seatLimit === null) return 0;
  return Math.max(0, seatsUsed - seatLimit);
}

/**
 * What a card's button does, decided from the subscription: nothing (a member who may not manage
 * billing), the plan in force, Free from the date a cancelled plan ends, or a move — which opens
 * the confirm, never the change itself.
 */
export type PlanCardAction =
  | { kind: 'none' }
  | { kind: 'current' }
  | { kind: 'freeFrom'; date: string }
  | { kind: 'choose' | 'upgrade' | 'switch' };

/** A dearer plan than the current one is a step up. */
function isStepUp(plan: BillingPlan, current: BillingPlan | null): boolean {
  return current !== null && plan.priceMonthly > current.priceMonthly;
}

/**
 * What `plan`'s button does for this workspace: the current plan is marked; a member who may not
 * manage billing gets nothing else; with no subscription a dearer plan than Free is an upgrade and
 * any other a choice; subscribed, Free is a switch (an end at period end — or "Free from" once
 * that is set), a dearer plan an upgrade, a cheaper one a switch.
 */
export function planCardAction({
  plan,
  current,
  subscription,
  canManage,
}: {
  plan: BillingPlan;
  current: BillingPlan | null;
  subscription: BillingSubscription | null;
  canManage: boolean;
}): PlanCardAction {
  if (current?.id === plan.id) return { kind: 'current' };
  if (!canManage) return { kind: 'none' };
  if (subscription && isFreePlan(plan)) {
    return subscription.cancelAtPeriodEnd
      ? { kind: 'freeFrom', date: subscription.currentPeriodEnd }
      : { kind: 'switch' };
  }
  if (isStepUp(plan, current)) return { kind: 'upgrade' };
  return subscription ? { kind: 'switch' } : { kind: 'choose' };
}

/** Which line the Billing notice reads, by the subscription's state. */
export type SubscriptionNoticeKind =
  'renews' | 'ends' | 'trial' | 'pastDue' | 'incomplete';

/**
 * The one notice under the plan, as Claude's billing page states its subscription: set to end
 * beats everything (it carries "Resubscribe"); a trial says when it ends; a payment that failed or
 * has not gone through says so; a running plan says when it renews. `null` with no subscription
 * (Free) or one that is already over.
 */
export function subscriptionNoticeKind(
  subscription: BillingSubscription | null,
): SubscriptionNoticeKind | null {
  if (!subscription) return null;
  if (subscription.cancelAtPeriodEnd) return 'ends';
  switch (subscription.status) {
    case 'active':
      return 'renews';
    case 'trialing':
      return 'trial';
    case 'past_due':
    case 'unpaid':
      return 'pastDue';
    case 'incomplete':
      return 'incomplete';
    default:
      return null;
  }
}
