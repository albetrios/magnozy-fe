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

export function inviteViewOf({
  hasToken,
  preview,
  error,
}: {
  hasToken: boolean;
  preview: InvitationPreview | undefined;
  error: unknown;
}): InviteView {
  // No token, an unknown id or a wrong token: the design shows the "revoked" copy.
  if (!hasToken) return 'revoked';
  if (error) {
    return error instanceof HttpError && error.status === 404 ? 'revoked' : 'failed';
  }
  if (!preview) return 'loading';
  if (preview.state !== 'valid') return preview.state;
  if (!preview.signedIn) return 'signedOut';
  if (preview.emailMatches === false) return 'wrong';
  return 'valid';
}

/** Up to two letters for the workspace tile: "Studio Collective" → "SC". */
export function workspaceInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0));
  return letters.join('').toUpperCase();
}
