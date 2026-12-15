import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';

/**
 * Why a provider hand-off failed, as `/auth/callback-error?reason=` names it.
 * Declared here, not imported: pages never import from other pages — the
 * callback-error island's `validateCallbackErrorSearch` holds the same three
 * values and drops anything else.
 */
export type CallbackFailureReason = 'access_denied' | 'invalid_state' | 'server_error';

/** Provider `?error=` values that mean the person said no (OAuth 2.0 §4.1.2.1, Apple). */
const DENIAL_ERRORS = new Set(['access_denied', 'user_cancelled_authorize']);

/**
 * Whether the provider answered at all. A bare visit to `/callback/<provider>`
 * carries neither a code nor an error: nothing failed from the visitor's side,
 * so the page sends them to `/login` instead of an error screen.
 */
export function hasProviderAnswer(search: string = window.location.search): boolean {
  const params = new URLSearchParams(search);
  return params.has('code') || params.has('error') || params.has('reason');
}

/**
 * Map a failed hand-off to its reason. The URL wins (the provider's denial, or
 * magnozy-be's Apple form_post redirect `reason=oauth_cancelled|oauth_expired`),
 * then the API refusal (`oauth_expired` = the state was missing, spent, expired
 * or not this browser's); everything else is `server_error`.
 */
export function callbackFailureReason(
  error: unknown,
  search: string = window.location.search,
): CallbackFailureReason {
  const params = new URLSearchParams(search);
  const providerError = params.get('error');
  const redirectReason = params.get('reason');
  if (
    (providerError !== null && DENIAL_ERRORS.has(providerError)) ||
    redirectReason === 'oauth_cancelled'
  ) {
    return 'access_denied';
  }
  if (redirectReason === 'oauth_expired' || apiErrorReasonOf(error) === 'oauth_expired') {
    return 'invalid_state';
  }
  return 'server_error';
}
