import { queryClient } from '@/core/http/queryClient.ts';
import { listChannelAccounts } from '@/shared/api/channel-accounts-api.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { getAccessToken, organizationClaimOf } from '@/shared/auth/token.ts';

/**
 * Start the organization shell's first read while its chunks download: the
 * workspace's Instagram accounts, which the identity menu and every page wait on
 * (the automations list shows its skeleton until they arrive).
 *
 * @remarks
 * Same key and fetcher as `useChannelAccounts`, so the mounted hook reads this
 * entry instead of asking again (the default `staleTime` keeps it fresh). Called
 * from the shell route's loader, after the guards have set the active organization, and
 * by a sign-in for the organization its token names (`startSignInReads`) — so it only
 * reads with a session. A failure is left to the hook, which owns the retry. Its own chunk:
 * `routeTree.tsx` is the entry chunk, and the fetcher's schema must not ride in it.
 */
export function prefetchShellData(organizationId: string): Promise<void> {
  // `query`, not the deprecated `prefetchQuery`; its rejection is swallowed the
  // way `prefetchQuery` swallowed it, so a failed warm-up never fails the loader.
  return queryClient
    .query({
      queryKey: channelAccountQueryKeys.list(organizationId),
      queryFn: listChannelAccounts,
    })
    .then(
      () => undefined,
      () => undefined,
    );
}

/**
 * {@link prefetchShellData} for the organization a sign-in's token names. Nothing once
 * another token is in place: one organization's accounts must never be cached under
 * another's name.
 */
export async function prefetchTokenAccounts(accessToken: string): Promise<void> {
  const organizationId = organizationClaimOf(accessToken);
  if (organizationId === null || getAccessToken() !== accessToken) return;
  await prefetchShellData(organizationId);
}

/** Drop every workspace's accounts, in flight or answered (a sign-in that failed). */
export function forgetAccounts(): void {
  queryClient.removeQueries({ queryKey: channelAccountQueryKeys.all });
}
