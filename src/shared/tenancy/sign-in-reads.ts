import { queryClient } from '@/core/http/queryClient.ts';

import { ensureMyInvitations, myInvitationsQueryKey } from './my-invitations.ts';

/** The accounts' half, on demand: none of it belongs in the entry chunk. */
const loadAccountReads = () => import('@/shared/api/shell-data-prefetch.ts');

function forgetInvitations(): void {
  queryClient.removeQueries({ queryKey: myInvitationsQueryKey });
}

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
 * - The invitations a previous sign-in read are forgotten first, in flight or
 *   answered: this one may be someone else's.
 */
export function startSignInReads(accessToken: string): void {
  forgetInvitations();
  ensureMyInvitations().catch(() => undefined);
  loadAccountReads()
    .then((reads) => reads.prefetchTokenAccounts(accessToken))
    .catch(() => undefined);
}

/** Forget everything {@link startSignInReads} read, for a sign-in that failed. */
export function dropSignInReads(): void {
  forgetInvitations();
  loadAccountReads()
    .then((reads) => reads.forgetAccounts())
    .catch(() => undefined);
}
