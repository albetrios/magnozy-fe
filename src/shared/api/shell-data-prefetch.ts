import { queryClient } from '@/core/http/queryClient.ts';
import { listChannelAccounts } from '@/shared/api/channel-accounts-api.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { getAccessToken, organizationClaimOf } from '@/shared/auth/token.ts';
import { ensureMyInvitations } from '@/shared/tenancy/my-invitations.ts';

/**
 * Start the organization shell's first read while its chunks download: the
 * workspace's Instagram accounts, which the identity menu and every page wait on
 * (the automations list shows its skeleton until they arrive).
 *
 * @remarks
 * Same key and fetcher as `useChannelAccounts`, so the mounted hook reads this
 * entry instead of asking again (the default `staleTime` keeps it fresh). Called
 * from the shell route's loader, after the guards have set the active organization, and
 * by a sign-in or a restored session for the organization its token names
 * (`startSignInReads`) — so it only reads with a session. A failure is left to the hook,
 * which owns the retry. Its own chunk: `routeTree.tsx` is the entry chunk, and the
 * fetcher's schema must not ride in it.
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
 * Send what a sign-in, or a load that restores a session, lands on beside me/context,
 * not after it: the pending invitations, which `/` waits on to choose the landing page,
 * and the accounts of the organization the token names.
 *
 * @remarks
 * - **Why:** each of the two waited for the answer before it, so a start far from
 *   the server paid two more round trips, about a second each in production
 *   (MAGNOZY-FE-A). Neither reads another answer: the token names the organization.
 * - **How:** the same query keys as the later readers, which join the request in
 *   flight or read its answer. A failure is left to them.
 * - Nothing once another token is in place (this chunk can arrive after the session
 *   it was asked for): one person's answers must never be cached for the next.
 */
export async function startSignInReads(accessToken: string): Promise<void> {
  if (getAccessToken() !== accessToken) return;
  const organizationId = organizationClaimOf(accessToken);
  await Promise.allSettled([
    ensureMyInvitations(),
    organizationId === null ? undefined : prefetchShellData(organizationId),
  ]);
}
