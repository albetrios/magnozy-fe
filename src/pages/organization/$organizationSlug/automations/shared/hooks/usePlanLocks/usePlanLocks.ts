import { useQueryClient } from '@tanstack/react-query';

import { billingQueryKeys } from '@/shared/api/billing-query-keys.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { listPlanLockedFeatures, type PlanLockableFeature } from '../../plan-locks.ts';

/** Nothing locked — while the read loads, after it failed, or with no account yet. */
const NO_LOCKS: ReadonlySet<PlanLockableFeature> = new Set();

/** How long one answer stands: a plan changes rarely, and go-live checks again anyway. */
const PLAN_LOCKS_STALE_MS = 60_000;

/**
 * The query key, under the workspace's billing key as `settingsEntitlementsKey` is: a plan
 * change invalidates `billingQueryKeys.all`, so "Upgrade in Billing" unlocks the builder
 * without a reload (it stays mounted under the Settings modal).
 */
export function planLocksKey(organizationId: string | null, channelAccountId: string) {
  return [
    ...billingQueryKeys.org(organizationId),
    'channel-account-capabilities',
    channelAccountId,
  ] as const;
}

/** The locked parts as a set (a stable `select`, so it runs only when the answer changes). */
function toLockSet(locked: PlanLockableFeature[]): ReadonlySet<PlanLockableFeature> {
  return new Set(locked);
}

/**
 * The automation parts the account's plan leaves off (#39, D16): "Ask for their email", "Ask for
 * their phone number" and "Reply like a person" when the account's capabilities answer them
 * `plan_lacks_feature`. Read by the builder's switches and go-live check and by the start picker's
 * tiles (AU-L3). The account is the current one (`useChannelAccounts().current`, the one a draft is
 * saved to). While the read loads, or after it failed, nothing is locked — the parts work as
 * before and magnozy-be still refuses at go-live, in words.
 */
export function usePlanLocks(): ReadonlySet<PlanLockableFeature> {
  const organizationId = useOrganizationStore((state) => state.organizationId);
  const accountId = useChannelAccounts().current?.id ?? null;
  const query = useAppQuery({
    queryKey: planLocksKey(organizationId, accountId ?? ''),
    queryFn: () => listPlanLockedFeatures(accountId ?? ''),
    enabled: accountId !== null,
    staleTime: PLAN_LOCKS_STALE_MS,
    select: toLockSet,
    // Quiet: a failed read only means no lock is drawn; go-live still says what the plan lacks.
    notifyOnError: false,
  });
  return query.data ?? NO_LOCKS;
}

/**
 * Reads the plan's locks again, past the minute an answer stands, so a plan changed in another tab
 * counts at once. The fresh answer reaches every {@link usePlanLocks}. A read that fails rejects —
 * for a press that promises something only the answer can back (the list's Go live, AU-L3).
 */
export function useFetchPlanLocks(): () => Promise<ReadonlySet<PlanLockableFeature>> {
  const queryClient = useQueryClient();
  const organizationId = useOrganizationStore((state) => state.organizationId);
  const accountId = useChannelAccounts().current?.id ?? null;
  return async () => {
    if (accountId === null) return NO_LOCKS;
    const locked = await queryClient.query({
      queryKey: planLocksKey(organizationId, accountId),
      queryFn: () => listPlanLockedFeatures(accountId),
      staleTime: 0,
      retry: false,
    });
    return toLockSet(locked);
  };
}

/**
 * {@link useFetchPlanLocks} for a press a lock would refuse: a read that fails locks nothing —
 * go-live itself then answers.
 */
export function useReadPlanLocks(): () => Promise<ReadonlySet<PlanLockableFeature>> {
  const fetchLocks = useFetchPlanLocks();
  return async () => {
    try {
      return await fetchLocks();
    } catch {
      return NO_LOCKS;
    }
  };
}
