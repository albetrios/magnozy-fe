import { beforeEach, describe, expect, it, vi } from 'vitest';

const { postMock } = vi.hoisted(() => ({ postMock: vi.fn() }));
vi.mock('@/core/http/api.ts', () => ({ api: { post: postMock } }));

import { fetchInvitationPreview } from './invite.api.ts';

const wire = {
  state: 'valid',
  organization: {
    name: 'Studio Collective',
    logo_color: 'sky',
    slug: 'studio-collective',
  },
  role_name: 'Editor',
  inviter_first_name: 'Jane',
  expires_at: '2026-12-20T00:00:00.000Z',
  signed_in: false,
  email_matches: null,
};

beforeEach(() => {
  postMock.mockReset();
});

describe('fetchInvitationPreview', () => {
  it('reads the preview with the token in the body, slug included', async () => {
    postMock.mockResolvedValue({ data: wire });
    await expect(fetchInvitationPreview('inv_1', 'tok')).resolves.toEqual({
      state: 'valid',
      workspaceName: 'Studio Collective',
      workspaceSlug: 'studio-collective',
      roleName: 'Editor',
      inviterFirstName: 'Jane',
      signedIn: false,
      emailMatches: null,
    });
    expect(postMock).toHaveBeenCalledWith(
      '/tenancy/membership-invitations/{membership_invitation_id}/preview',
      expect.objectContaining({
        params: { membership_invitation_id: 'inv_1' },
        body: { token: 'tok' },
      }),
    );
  });

  it('reads a null slug (a personal organization) as null', async () => {
    postMock.mockResolvedValue({
      data: { ...wire, organization: { name: 'Solo', logo_color: 'sage', slug: null } },
    });
    expect((await fetchInvitationPreview('inv_1', 'tok')).workspaceSlug).toBeNull();
  });
});
