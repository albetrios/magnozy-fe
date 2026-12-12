/**
 * URL search-param schema for `/invite/$invitationId` (routeTree `validateSearch`).
 * `token` is the invitation's single-use secret from the email link. Optional:
 * the signed-in owner of the invited, verified email accepts without it. The
 * page consumes it off the URL on mount (`useConsumedSearchToken`); a guest's
 * token waits in this tab (`shared/tenancy/invite-token-stash.ts`).
 */
export interface InviteSearch {
  token?: string;
}

/**
 * routeTree's `validateSearch` for `/invite`: keeps the emailed `token` only when it is a
 * non-empty string.
 */
export function validateInviteSearch(search: Record<string, unknown>): InviteSearch {
  return typeof search.token === 'string' && search.token !== ''
    ? { token: search.token }
    : {};
}
