import type { BillingChangePlanPreview } from '@/shared/api/billing-contracts.ts';

/** What a plan move charges, as the confirm's summary shows it. */
export interface PlanChangePreview {
  /**
   * What is charged today; `null` when nothing is charged at once — the provider prorates a
   * move up on the next invoice, and a move down waits for the period's end.
   */
  dueTodayCents: number | null;
}

/**
 * A first plan (no subscription yet, so nothing for magnozy-be to preview): its price is charged
 * today. Nothing here charges anything; the move itself goes through the subscription routes.
 */
export function firstPlanPreview(periodCents: number): PlanChangePreview {
  return { dueTodayCents: periodCents };
}

/**
 * The confirm's money lines from magnozy-be's change preview
 * (`GET /billing/subscriptions/:id/change-plan/preview`). magnozy-be sends no "credit for unused
 * time", so the confirm hides that row (deferred); a zero due-now amount reads "On your next
 * invoice".
 */
export function toPlanChangePreview(
  preview: BillingChangePlanPreview,
): PlanChangePreview {
  return {
    dueTodayCents: preview.amountDueNowCents > 0 ? preview.amountDueNowCents : null,
  };
}
