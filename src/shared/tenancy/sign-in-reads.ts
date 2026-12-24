import { queryClient } from '@/core/http/queryClient.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { getAccessToken, organizationClaimOf } from '@/shared/auth/token.ts';

import { ensureMyInvitations, myInvitationsQueryKey } from './my-invitations.ts';

/**
 * Send what a sign-in lands on beside me/context, not after it: the pending
 * invitations, which `/` waits on to choose the landing page, and the active
 * organization's Instagram accounts, which the shell and the automations list wait on.
 *
 * @remarks
 * - **Why:** each of the two waited for the answer before it, so a sign-in far from
 *   the server paid two more round trips, about a second each in production
 *   (MAGNOZY-FE-A). Neither reads another answer: the token names the organization.
 * - **How:** the same query keys as the later readers, which join the request in
 *   flight or read its answer. A failure is left to them.
 * - The accounts fetcher is imported on demand, to keep its schema out of the entry
 *   chunk. By then a newer sign-in may hold the token, and one organization's accounts
 *   must not be cached under another's name, so the claim is read again.
 */
export function startSignInReads(accessToken: string): void {
  void ensureMyInvitations().catch(() => undefined);
  const organizationId = organizationClaimOf(accessToken);
  if (organizationId === null) return;
  import('@/shared/api/shell-data-prefetch.ts')
    .then(({ prefetchShellData }) => {
      const token = getAccessToken();
      if (token === null || organizationClaimOf(token) !== organizationId) return;
      return prefetchShellData(organizationId);
    })
    .catch(() => undefined);
}

/**
 * Forget the invitations a previous sign-in read, in flight or answered: they are
 * that person's, and the next sign-in in this tab may be someone else's.
 */
export function dropSignInInvitations(): void {
  queryClient.removeQueries({ queryKey: myInvitationsQueryKey });
}

/** Forget everything {@link startSignInReads} read, for a sign-in that failed. */
export function dropSignInReads(): void {
  dropSignInInvitations();
  queryClient.removeQueries({ queryKey: channelAccountQueryKeys.all });
}
