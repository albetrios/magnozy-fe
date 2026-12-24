import { queryClient } from '@/core/http/queryClient.ts';
import { listChannelAccounts } from '@/shared/api/channel-accounts-api.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';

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
