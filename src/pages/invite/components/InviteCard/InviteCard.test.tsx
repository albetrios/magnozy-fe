import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { InvitationPreview } from '../../invite.contracts.ts';
import { InviteCard, type InviteCardActions } from './InviteCard.tsx';

const preview: InvitationPreview = {
  state: 'valid',
  workspaceName: 'Studio Collective',
  workspaceSlug: 'studio-collective',
  roleName: 'Editor',
  inviterFirstName: 'Jane',
  signedIn: true,
  emailMatches: true,
};

const actions = (): InviteCardActions => ({
  accept: vi.fn(),
  decline: vi.fn(),
  openWorkspace: vi.fn(),
  signIn: vi.fn(),
  switchAccount: vi.fn(),
  retry: vi.fn(),
});

describe('InviteCard', () => {
  it('announces the loading line', async () => {
    renderWithProviders(
      <InviteCard
        view="loading"
        preview={undefined}
        pending={null}
        actions={actions()}
      />,
    );
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Loading your invitation…',
    );
  });

  it('shows the valid invite with its role chip and both answers', async () => {
    const handlers = actions();
    renderWithProviders(
      <InviteCard view="valid" preview={preview} pending={null} actions={handlers} />,
    );
    expect(
      await screen.findByRole('heading', { level: 1, name: "You're invited" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Jane invited you to join Studio Collective as an Editor.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('accept-invite-role')).toHaveTextContent('Editor role');
    // Focus lands on the heading, so the primary arrives at rest (no focus fill).
    expect(screen.getByTestId('accept-invite-title')).toHaveFocus();
    const accept = screen.getByTestId('accept-invite-primary');
    await userEvent.click(accept);
    await userEvent.click(screen.getByTestId('accept-invite-decline'));
    expect(handlers.accept).toHaveBeenCalledTimes(1);
    expect(handlers.decline).toHaveBeenCalledTimes(1);
  });

  it('says it is joining and holds Decline while the accept runs', async () => {
    renderWithProviders(
      <InviteCard view="valid" preview={preview} pending="accept" actions={actions()} />,
    );
    expect(await screen.findByTestId('accept-invite-primary')).toHaveTextContent(
      'Joining…',
    );
    expect(screen.getByTestId('accept-invite-decline')).toBeDisabled();
  });

  it('drops the inviter when magnozy-be knows no name (D42)', async () => {
    renderWithProviders(
      <InviteCard
        view="valid"
        preview={{ ...preview, inviterFirstName: null }}
        pending={null}
        actions={actions()}
      />,
    );
    expect(
      await screen.findByText("You're invited to join Studio Collective as an Editor."),
    ).toBeInTheDocument();
  });

  it.each([
    ['expired', 'This invitation expired', 'Back to sign in'],
    ['revoked', 'Invitation revoked', 'Back to sign in'],
  ] as const)('links %s back to sign in', async (view, title, action) => {
    renderWithProviders(
      <InviteCard view={view} preview={preview} pending={null} actions={actions()} />,
    );
    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: action })).toHaveAttribute('href', '/login');
  });

  it.each([
    ['accepted', 'Go to workspace', 'openWorkspace'],
    ['wrong', 'Switch account', 'switchAccount'],
    ['signedOut', 'Sign in', 'signIn'],
    ['failed', 'Try again', 'retry'],
  ] as const)('runs the %s action', async (view, label, handler) => {
    const handlers = actions();
    renderWithProviders(
      <InviteCard view={view} preview={preview} pending={null} actions={handlers} />,
    );
    await userEvent.click(await screen.findByRole('button', { name: label }));
    expect(handlers[handler]).toHaveBeenCalledTimes(1);
  });
});
