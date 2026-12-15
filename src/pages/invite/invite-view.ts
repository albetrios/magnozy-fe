import { HttpError } from '@/shared/errors/HttpError.ts';

import type { InvitationPreview } from './invite.contracts.ts';

/**
 * The card's content (workspace-invitation.md, States): the invitation's own
 * state, refined by who is looking — a valid invite needs a signed-in session
 * whose email is the invited one. `failed` is the network/server case the
 * design leaves to "Something went wrong"; it keeps the card and offers a retry.
 */
export type InviteView =
  | 'loading'
  | 'valid'
  | 'accepted'
  | 'expired'
  | 'revoked'
  | 'wrong'
  | 'signedOut'
  | 'failed';

/**
 * Pure: picks which state the invite card shows from the token, the preview and its error
 * — the invitation's own state, refined by whether the signed-in user is the invited one.
 */
export function inviteViewOf({
  hasToken,
  preview,
  error,
}: {
  hasToken: boolean;
  preview: InvitationPreview | undefined;
  error: unknown;
}): InviteView {
  // No token, an unknown id or a wrong token: the design shows the "revoked" copy. A
  // malformed id (magnozy-be answers 400: not "an entity prefix and 21 characters") is an
  // unknown one too — a retry can never succeed, so it is not "Something went wrong".
  if (!hasToken) return 'revoked';
  if (error) {
    return error instanceof HttpError && (error.status === 404 || error.status === 400)
      ? 'revoked'
      : 'failed';
  }
  if (!preview) return 'loading';
  if (preview.state !== 'valid') return preview.state;
  if (!preview.signedIn) return 'signedOut';
  if (preview.emailMatches === false) return 'wrong';
  return 'valid';
}
