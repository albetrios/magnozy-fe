import { previewSubscriptionPlanChange } from '@/shared/api/billing-api.ts';
import type {
  BillingChangePlanPreview,
  BillingSubscription,
} from '@/shared/api/billing-contracts.ts';
import { billingQueryKeys } from '@/shared/api/billing-query-keys.ts';
import { isClientRefusal, isHttpError } from '@/shared/errors/HttpError.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  firstPlanPreview,
  type PlanChangePreview,
  toPlanChangePreview,
} from './plan-change-preview.ts';
import type { PlanOption } from './plan-rows.ts';

/** What the confirm knows about a move's money lines. */
export type PlanChangePreviewState =
  | { status: 'ready'; preview: PlanChangePreview }
  | { status: 'loading' }
  /** magnozy-be refused the move (`422`): the confirm says so and cannot run it. */
  | { status: 'refused' };

/**
 * The money lines of the plan confirm. A first plan (no subscription) is charged its price today,
 * worked out here; a move of a live subscription asks magnozy-be's change preview. A preview that
 * fails for any other reason falls back to "On your next invoice" — the move itself still answers
 * with its own error if it cannot be made.
 */
export function usePlanChangePreview({
  subscription,
  option,
}: {
  subscription: BillingSubscription | null;
  /** The price the move is for; `null` while the confirm is closed. */
  option: PlanOption | null;
}): PlanChangePreviewState {
  const organizationId = useOrganizationStore((state) => state.organizationId);
  const subscriptionId = subscription?.id ?? null;
  const move = {
    subscriptionId: subscriptionId ?? '',
    planId: option?.planId ?? '',
    billingCycle: option?.cycle ?? 'monthly',
  };
  const query = useAppQuery({
    queryKey: billingQueryKeys.changePlanPreview(organizationId, move),
    queryFn: () => previewSubscriptionPlanChange(move),
    enabled: subscriptionId !== null && option !== null,
    // A preview is read on every open: a fresh one each time, never a stale charge.
    staleTime: 0,
    // A 422 is an answer, not a failure to retry.
    retry: (failureCount, error) => !isClientRefusal(error) && failureCount < 2,
    // The confirm renders every failure in place (refused line, or the prorated fallback).
    notifyOnError: false,
  });

  if (subscriptionId === null) {
    return { status: 'ready', preview: firstPlanPreview(option?.periodCents ?? 0) };
  }
  return previewStateOf(query.data, query.error);
}

/** A live subscription's preview answer, read for the confirm. */
function previewStateOf(
  data: BillingChangePlanPreview | undefined,
  error: Error | null,
): PlanChangePreviewState {
  if (data) return { status: 'ready', preview: toPlanChangePreview(data) };
  if (error === null) return { status: 'loading' };
  if (isHttpError(error) && error.status === 422) return { status: 'refused' };
  return { status: 'ready', preview: { dueTodayCents: null } };
}
