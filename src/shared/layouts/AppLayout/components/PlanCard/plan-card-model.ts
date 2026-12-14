import type { PlanAccess } from '@/shared/tenancy/plan-access.ts';

/** What the plan card's button says (shell.md › Identity menu 9). */
export type PlanCardAction = 'upgrade' | 'manage' | 'updateCard';

/**
 * Pure: the card's button — "Update card" in grace or once lapsed, else "Upgrade" on Free (no
 * paid subscription, or the current plan costs nothing) and "Manage" on a paid plan.
 * `hasSubscription` / `onFreePlan` are `undefined` while unknown, which reads as "Manage"
 * (never an upsell to a paying workspace).
 */
export function planCardAction(
  state: PlanAccess['state'],
  hasSubscription: boolean | undefined,
  onFreePlan?: boolean,
): PlanCardAction {
  if (state !== 'active') return 'updateCard';
  return hasSubscription === false || onFreePlan === true ? 'upgrade' : 'manage';
}
