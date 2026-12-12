import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import type { InvitationPreview } from './invite.contracts.ts';
import { inviteViewOf, workspaceInitials } from './invite-view.ts';

const preview = (overrides: Partial<InvitationPreview> = {}): InvitationPreview => ({
  state: 'valid',
  workspaceName: 'Studio Collective',
  roleName: 'Editor',
  inviterFirstName: 'Jane',
  signedIn: true,
  emailMatches: true,
  ...overrides,
});

const httpError = (status: number) =>
  new HttpError('failed', status, '/tenancy/membership-invitations/inv/preview', 'POST');

describe('inviteViewOf', () => {
  it('shows a link without its token as revoked', () => {
    expect(inviteViewOf({ hasToken: false, preview: undefined, error: null })).toBe(
      'revoked',
    );
  });

  it('is loading until the preview arrives', () => {
    expect(inviteViewOf({ hasToken: true, preview: undefined, error: null })).toBe(
      'loading',
    );
  });

  it('maps a 404 to revoked and any other failure to failed', () => {
    expect(
      inviteViewOf({ hasToken: true, preview: undefined, error: httpError(404) }),
    ).toBe('revoked');
    expect(
      inviteViewOf({ hasToken: true, preview: undefined, error: httpError(500) }),
    ).toBe('failed');
  });

  it('keeps the invitation state when it is not valid', () => {
    for (const state of ['accepted', 'expired', 'revoked'] as const) {
      expect(
        inviteViewOf({ hasToken: true, preview: preview({ state }), error: null }),
      ).toBe(state);
    }
  });

  it('asks a guest to sign in, and a different account to switch', () => {
    expect(
      inviteViewOf({
        hasToken: true,
        preview: preview({ signedIn: false, emailMatches: null }),
        error: null,
      }),
    ).toBe('signedOut');
    expect(
      inviteViewOf({
        hasToken: true,
        preview: preview({ emailMatches: false }),
        error: null,
      }),
    ).toBe('wrong');
    expect(inviteViewOf({ hasToken: true, preview: preview(), error: null })).toBe(
      'valid',
    );
  });
});

describe('workspaceInitials', () => {
  it('takes the first letter of up to two words', () => {
    expect(workspaceInitials('Studio Collective')).toBe('SC');
    expect(workspaceInitials('acme')).toBe('A');
    expect(workspaceInitials('  north  star  labs ')).toBe('NS');
  });
});
