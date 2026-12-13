import type { BillingSubscription } from '@/shared/api/billing-contracts.ts';

/** What a plan move charges, as the confirm's summary shows it. */
export interface PlanChangePreview {
  /** Credit for the unused part of the current period; `null` when unknown (row hidden). */
  creditCents: number | null;
  /** What is charged today; `null` when the provider works it out on the next invoice. */
  dueTodayCents: number | null;
}

/**
 * The money lines of the plan confirm ("Credit for unused time", "Due today"). meepzo-be has no
 * preview route, so this is a frontend fixture: a first plan charges its price today, and a
 * change between paid plans is prorated by the provider on the next invoice — the honest answer
 * without the provider's own numbers. Nothing here charges anything; the move itself still goes
 * through the subscription routes.
 *
 * REPLACE_WITH_API: GET /api/v1/billing/subscriptions/:id/change-preview?plan_id=&billing_cycle=
 */
export function previewPlanChange({
  subscription,
  periodCents,
}: {
  subscription: BillingSubscription | null;
  periodCents: number;
}): PlanChangePreview {
  if (subscription === null) return { creditCents: null, dueTodayCents: periodCents };
  return { creditCents: null, dueTodayCents: null };
}
