import { api } from '@/core/http/api.ts';

import { type InvitationPreview, invitationPreviewWire } from './invite.contracts.ts';

/**
 * Read the invitation behind an emailed link (`POST …/preview`, the token in
 * the body, never the URL). An unknown id or a wrong token is a 404 — the page
 * shows it as a withdrawn invitation.
 *
 * @remarks `skip401`: the route reads a missing or bad bearer as signed out, so
 * a 401 is never an expired token to refresh and replay.
 */
export async function fetchInvitationPreview(
  invitationId: string,
  token: string,
): Promise<InvitationPreview> {
  const response = await api.post(
    '/tenancy/membership-invitations/{membership_invitation_id}/preview',
    {
      params: { membership_invitation_id: invitationId },
      body: { token },
      skip401: true,
    },
  );
  const row = invitationPreviewWire.parse(response.data);
  return {
    state: row.state,
    workspaceName: row.organization.name,
    workspaceSlug: row.organization.slug,
    roleName: row.role_name,
    inviterFirstName: row.inviter_first_name,
    signedIn: row.signed_in,
    emailMatches: row.email_matches,
  };
}
