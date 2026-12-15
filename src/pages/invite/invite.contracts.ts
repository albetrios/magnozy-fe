import { z } from 'zod';

import type { ApiData } from '@/core/http/api.ts';
import { wireSchema } from '@/core/http/wire-schema.ts';

/*
 * `POST /tenancy/membership-invitations/:id/preview` (magnozy-be route 118): what
 * the invitation page shows to whoever holds the emailed token. Public, with an
 * optional bearer — `signed_in` and `email_matches` say who is looking.
 * `organization.slug` (B14) lets "Go to workspace" open it directly.
 */
type ApiInvitationPreview = NonNullable<
  ApiData<'/tenancy/membership-invitations/{membership_invitation_id}/preview', 'post'>
>;

const INVITATION_STATES = ['valid', 'accepted', 'expired', 'revoked'] as const;

/**
 * Zod schema for the invitation preview magnozy-be returns to the token holder, checked
 * against the generated API type.
 */
export const invitationPreviewWire = wireSchema<ApiInvitationPreview>()(
  z.object({
    state: z.enum(INVITATION_STATES),
    organization: z.object({
      name: z.string(),
      // B14: `null` for a personal organization.
      slug: z.string().nullable(),
      logo_color: z.enum(['sky', 'lavender', 'sage', 'peach', 'slate']),
    }),
    role_name: z.string(),
    inviter_first_name: z.string().nullable(),
    expires_at: z.string(),
    signed_in: z.boolean(),
    email_matches: z.boolean().nullable(),
  }),
);

type InvitationState = (typeof INVITATION_STATES)[number];

/** One invitation, as the page shows it. */
export interface InvitationPreview {
  state: InvitationState;
  workspaceName: string;
  /** The workspace's slug, to open it directly; `null` when the preview names none. */
  workspaceSlug: string | null;
  roleName: string;
  /** Who invited them; `null` when magnozy-be knows no name (D42). */
  inviterFirstName: string | null;
  signedIn: boolean;
  /** Whether the signed-in, verified email is the invited one; `null` when signed out. */
  emailMatches: boolean | null;
}
