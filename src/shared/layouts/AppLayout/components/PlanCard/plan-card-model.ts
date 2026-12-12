import type { PlanAccess } from '@/shared/tenancy/plan-access.ts';

/** What the plan card's button says (shell.md › Identity menu 9). */
export type PlanCardAction = 'upgrade' | 'manage' | 'updateCard';

/**
 * Pure: the card's button — "Update card" in grace or once lapsed, else "Upgrade" with no paid
 * subscription (Free) and "Manage" with one. `hasSubscription` is `undefined` while unknown,
 * which reads as "Manage" (never an upsell to a paying workspace).
 */
export function planCardAction(
  state: PlanAccess['state'],
  hasSubscription: boolean | undefined,
): PlanCardAction {
  if (state !== 'active') return 'updateCard';
  return hasSubscription === false ? 'upgrade' : 'manage';
}
