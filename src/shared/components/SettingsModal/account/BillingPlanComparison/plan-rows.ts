import type {
  BillingCycle,
  BillingPlan,
  BillingSubscription,
} from '@/shared/api/billing-contracts.ts';
import {
  type AppIcon,
  CreditCard,
  Crown,
  Eye,
  Heart,
  MessageCircle,
  Users,
  Zap,
} from '@/shared/icons/index.ts';

import { isFreePlan, PLAN_FEATURE_CATALOG, readPlanFeature } from './plan-comparison.ts';

/**
 * One price a plan row offers (md:settings-billing.md "Plans"): Free has one ("free forever"),
 * a paid plan its monthly price and — when it has one — its yearly price per month.
 */
export interface PlanOption {
  planId: string;
  cycle: BillingCycle;
  /** The price shown on the button: a month's worth, in minor units. */
  monthlyCents: number;
  /** What the cycle costs per period: a month's price, or the whole year's. */
  periodCents: number;
  /** The yearly saving against twelve monthly payments, when there is one. */
  savingsPercent: number | null;
}

/** The options of one plan, monthly first. */
export function planOptions(plan: BillingPlan): PlanOption[] {
  if (isFreePlan(plan)) {
    return [
      {
        planId: plan.id,
        cycle: 'monthly',
        monthlyCents: 0,
        periodCents: 0,
        savingsPercent: null,
      },
    ];
  }
  const options: PlanOption[] = [
    {
      planId: plan.id,
      cycle: 'monthly',
      monthlyCents: plan.priceMonthly,
      periodCents: plan.priceMonthly,
      savingsPercent: null,
    },
  ];
  if (plan.priceYearly !== null) {
    const percent = Math.round((1 - plan.priceYearly / (plan.priceMonthly * 12)) * 100);
    options.push({
      planId: plan.id,
      cycle: 'yearly',
      monthlyCents: Math.round(plan.priceYearly / 12),
      periodCents: plan.priceYearly,
      savingsPercent: percent > 0 ? percent : null,
    });
  }
  return options;
}

/** Whether the workspace is set to drop its paid plan at the end of the period. */
function isCancelling(subscription: BillingSubscription | null): boolean {
  return Boolean(subscription?.cancelAtPeriodEnd);
}

/**
 * What an option's sub-line says (the design's "Meta line"): the option in force, a paid plan
 * set to end ("ends … · tap to keep"), Free once that end is set ("starts …"), else an upgrade
 * or a choice.
 */
export type OptionStatus =
  | { kind: 'current' }
  | { kind: 'ending'; date: string }
  | { kind: 'starting'; date: string }
  | { kind: 'upgrade' }
  | { kind: 'choose' };

/** The status of `option` on `plan` for this workspace. */
export function optionStatus({
  plan,
  option,
  current,
  subscription,
}: {
  plan: BillingPlan;
  option: PlanOption;
  current: BillingPlan | null;
  subscription: BillingSubscription | null;
}): OptionStatus {
  const onPlan = current?.id === plan.id;
  const free = isFreePlan(plan);
  // Free has no cycle; a paid plan is current on the cycle it is billed on.
  const sameCycle =
    free || subscription === null || subscription.billingCycle === option.cycle;
  if (subscription && isCancelling(subscription)) {
    if (onPlan && sameCycle)
      return { kind: 'ending', date: subscription.currentPeriodEnd };
    if (free) return { kind: 'starting', date: subscription.currentPeriodEnd };
  }
  if (onPlan && sameCycle) return { kind: 'current' };
  if (current !== null && plan.priceMonthly > current.priceMonthly)
    return { kind: 'upgrade' };
  return { kind: 'choose' };
}

/** How a pick moves the plan, which names the confirm's title and button. */
export type PlanMoveKind = 'upgrade' | 'switch' | 'cycle';

/**
 * What pressing an option does (md:settings-billing.md "Plan-pick mapping"): nothing, keep a
 * plan that is set to end, open the cancel confirm (Free from a paid plan), or open the plan
 * confirm as an upgrade, a switch to a cheaper plan, or a change of billing cycle.
 */
export type PlanPick =
  | { kind: 'none' }
  | { kind: 'keep' }
  | { kind: 'cancel' }
  | { kind: 'confirm'; move: PlanMoveKind; planId: string; cycle: BillingCycle };

/** Maps a pressed option to what it does. */
export function planPick({
  plan,
  option,
  current,
  subscription,
}: {
  plan: BillingPlan;
  option: PlanOption;
  current: BillingPlan | null;
  subscription: BillingSubscription | null;
}): PlanPick {
  const onPaidPlan = subscription !== null && current !== null && !isFreePlan(current);
  if (isFreePlan(plan)) {
    if (!onPaidPlan || isCancelling(subscription)) return { kind: 'none' };
    return { kind: 'cancel' };
  }
  if (current?.id === plan.id && subscription) {
    if (subscription.billingCycle === option.cycle) {
      return isCancelling(subscription) ? { kind: 'keep' } : { kind: 'none' };
    }
    return { kind: 'confirm', move: 'cycle', planId: plan.id, cycle: option.cycle };
  }
  const upgrade = current === null || plan.priceMonthly > current.priceMonthly;
  return {
    kind: 'confirm',
    move: upgrade ? 'upgrade' : 'switch',
    planId: plan.id,
    cycle: option.cycle,
  };
}

/** A plan's sticker: the design's three (chat bubble · zap · crown, D179), by rank, on its pastel. */
export interface PlanSticker {
  icon: AppIcon;
  /** A `settingsTileTone` index: lavender, butter, mint, then sky. */
  tone: number;
}

const PLAN_STICKERS: readonly PlanSticker[] = [
  { icon: MessageCircle, tone: 0 },
  { icon: Zap, tone: 3 },
  { icon: Crown, tone: 2 },
  { icon: CreditCard, tone: 4 },
];

/** The sticker of the plan at `rank` (0 = the cheapest); a fifth plan reuses the last. */
export function planSticker(rank: number): PlanSticker {
  return PLAN_STICKERS[Math.max(0, rank)] ?? (PLAN_STICKERS.at(-1) as PlanSticker);
}

/** One feature tag under a plan's tagline. */
export type PlanTag =
  | { kind: 'everythingIn'; plan: string }
  | { kind: 'seats'; seats: number | null }
  | { kind: 'feature'; label: string };

/** The icon a tag wears (13px in the design). */
export function planTagIcon(tag: PlanTag): AppIcon {
  if (tag.kind === 'seats') return Users;
  if (tag.kind === 'everythingIn') return Zap;
  if (tag.label.includes('priority')) return Heart;
  return Eye;
}

/**
 * A plan's tags, read from the catalog: the cheapest lists its seats and what it includes; every
 * other plan builds on the one below ("Everything in Free") and adds what that one lacks.
 */
export function planTags(sorted: readonly BillingPlan[], index: number): PlanTag[] {
  const plan = sorted[index];
  if (!plan) return [];
  const below = index > 0 ? sorted[index - 1] : undefined;
  const tags: PlanTag[] = [];
  if (below) tags.push({ kind: 'everythingIn', plan: below.name });
  else tags.push({ kind: 'seats', seats: plan.seatLimit });
  if (below && plan.seatLimit !== below.seatLimit) {
    tags.push({ kind: 'seats', seats: plan.seatLimit });
  }
  for (const feature of PLAN_FEATURE_CATALOG) {
    const has = readPlanFeature(plan.features, feature.key).kind !== 'excluded';
    const hadBelow = below
      ? readPlanFeature(below.features, feature.key).kind !== 'excluded'
      : false;
    if (has && !hadBelow) tags.push({ kind: 'feature', label: feature.label });
  }
  return tags;
}
