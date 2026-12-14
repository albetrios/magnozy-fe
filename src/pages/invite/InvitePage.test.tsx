import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { readStashedInviteToken } from '@/shared/tenancy/invite-token-stash.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const {
  navigateMock,
  useSearchMock,
  fetchPreviewMock,
  acceptMock,
  declineMock,
  logoutMock,
  notifySuccessMock,
  notifyWarningMock,
  notifyErrorMock,
  reportErrorMock,
} = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  useSearchMock: vi.fn(),
  fetchPreviewMock: vi.fn(),
  acceptMock: vi.fn(),
  declineMock: vi.fn(),
  logoutMock: vi.fn(),
  notifySuccessMock: vi.fn(),
  notifyWarningMock: vi.fn(),
  notifyErrorMock: vi.fn(),
  reportErrorMock: vi.fn(),
}));

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    useParams: () => ({ invitationId: 'inv_test' }),
    useSearch: () => useSearchMock() as unknown,
    useNavigate: () => navigateMock,
  };
});
vi.mock('./invite.api.ts', () => ({ fetchInvitationPreview: fetchPreviewMock }));
vi.mock('@/shared/tenancy/accept-invitation.ts', () => ({
  acceptInvitationAndOpenWorkspace: acceptMock,
}));
vi.mock('@/shared/tenancy/my-invitations.ts', () => ({
  declineInvitation: declineMock,
  invalidateMyInvitations: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/shared/auth/service.ts', () => ({ logout: logoutMock }));
vi.mock('@/shared/notify/index.ts', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  const notify = actual.notify as Record<string, unknown>;
  return {
    ...actual,
    notify: {
      ...notify,
      success: notifySuccessMock,
      warning: notifyWarningMock,
      error: notifyErrorMock,
    },
  };
});
vi.mock('@/shared/errors/errorHandler.ts', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return { ...actual, reportError: reportErrorMock };
});

import { InvitePage } from './InvitePage.tsx';

const validPreview = {
  state: 'valid',
  workspaceName: 'Studio Collective',
  workspaceSlug: 'studio-collective',
  roleName: 'Editor',
  inviterFirstName: 'Jane',
  signedIn: true,
  emailMatches: true,
};

beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
  useSearchMock.mockReturnValue({ token: 'test-token' });
  fetchPreviewMock.mockResolvedValue(validPreview);
  acceptMock.mockResolvedValue({
    organizationId: 'org_1',
    slug: 'acme',
    switchError: null,
  });
  declineMock.mockResolvedValue(undefined);
  logoutMock.mockResolvedValue(undefined);
});

describe('InvitePage', () => {
  it('reads the invitation with the link token and writes nothing on its own', async () => {
    renderWithProviders(<InvitePage />);
    expect(
      await screen.findByRole('heading', { level: 1, name: "You're invited" }),
    ).toBeInTheDocument();
    expect(fetchPreviewMock).toHaveBeenCalledWith('inv_test', 'test-token');
    expect(acceptMock).not.toHaveBeenCalled();
  });

  it("opens an accepted invitation's workspace by the preview's slug", async () => {
    fetchPreviewMock.mockResolvedValue({ ...validPreview, state: 'accepted' });
    renderWithProviders(<InvitePage />);
    await userEvent.click(await screen.findByTestId('accept-invite-primary'));
    expect(navigateMock).toHaveBeenCalledWith({
      to: '/organization/$organizationSlug',
      params: { organizationSlug: 'studio-collective' },
      replace: true,
    });
  });

  it('hands an accepted invitation without a slug to the resolver', async () => {
    fetchPreviewMock.mockResolvedValue({
      ...validPreview,
      state: 'accepted',
      workspaceSlug: null,
    });
    renderWithProviders(<InvitePage />);
    await userEvent.click(await screen.findByTestId('accept-invite-primary'));
    expect(navigateMock).toHaveBeenCalledWith({ to: '/', replace: true });
  });

  it('accepts once, opens the workspace and says so', async () => {
    renderWithProviders(<InvitePage />);
    const accept = await screen.findByTestId('accept-invite-primary');
    await userEvent.dblClick(accept);

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith(
        expect.objectContaining({ replace: true }),
      ),
    );
    expect(acceptMock).toHaveBeenCalledTimes(1);
    expect(acceptMock).toHaveBeenCalledWith('inv_test', 'test-token');
    expect(notifySuccessMock).toHaveBeenCalledWith(
      'You joined Studio Collective as Editor',
    );
  });

  it('declines once on a double press, while the page leaves for sign-in', async () => {
    renderWithProviders(<InvitePage />);
    await userEvent.dblClick(await screen.findByTestId('accept-invite-decline'));

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({ to: '/login', replace: true }),
    );
    expect(declineMock).toHaveBeenCalledTimes(1);
  });

  it('frees the buttons again when the accept fails, so it can be retried', async () => {
    acceptMock.mockRejectedValueOnce(new Error('nope'));
    renderWithProviders(<InvitePage />);
    const accept = await screen.findByTestId('accept-invite-primary');
    await userEvent.click(accept);
    await waitFor(() => expect(notifyErrorMock).toHaveBeenCalledTimes(1));

    await userEvent.click(await screen.findByTestId('accept-invite-primary'));
    await waitFor(() => expect(acceptMock).toHaveBeenCalledTimes(2));
  });

  // INV-1: a join whose workspace could not be opened is still a join.
  it('hands a joined-but-not-opened workspace to the resolver, never to sign-in', async () => {
    const switchError = new Error('switch failed');
    acceptMock.mockResolvedValue({ organizationId: 'org_1', slug: null, switchError });
    renderWithProviders(<InvitePage />);
    await userEvent.click(await screen.findByTestId('accept-invite-primary'));

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({ to: '/', replace: true }),
    );
    expect(reportErrorMock).toHaveBeenCalledWith(switchError, expect.anything());
    expect(notifyWarningMock).toHaveBeenCalledTimes(1);
  });

  it('declines and goes to sign-in with a toast', async () => {
    renderWithProviders(<InvitePage />);
    await userEvent.click(await screen.findByTestId('accept-invite-decline'));

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({ to: '/login', replace: true }),
    );
    expect(declineMock).toHaveBeenCalledWith('inv_test');
    expect(notifySuccessMock).toHaveBeenCalledWith('Invitation declined');
  });

  it('reports a failed accept and re-reads the invitation', async () => {
    acceptMock.mockRejectedValue(new Error('nope'));
    renderWithProviders(<InvitePage />);
    await userEvent.click(await screen.findByTestId('accept-invite-primary'));

    await waitFor(() => expect(notifyErrorMock).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(fetchPreviewMock).toHaveBeenCalledTimes(2));
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('asks a guest to sign in, keeping the token in the tab (E-5)', async () => {
    fetchPreviewMock.mockResolvedValue({
      ...validPreview,
      signedIn: false,
      emailMatches: null,
    });
    renderWithProviders(<InvitePage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }));

    expect(navigateMock).toHaveBeenCalledWith({
      to: '/login',
      search: { redirect: '/invite/inv_test' },
    });
    expect(readStashedInviteToken('inv_test')).toBe('test-token');
  });

  it('signs a different account out to switch', async () => {
    fetchPreviewMock.mockResolvedValue({ ...validPreview, emailMatches: false });
    renderWithProviders(<InvitePage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Switch account' }));
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });

  it('shows an unknown id or wrong token as revoked', async () => {
    fetchPreviewMock.mockRejectedValue(
      new HttpError('Not found', 404, '/preview', 'POST'),
    );
    renderWithProviders(<InvitePage />);
    expect(
      await screen.findByRole('heading', { name: 'Invitation revoked' }),
    ).toBeInTheDocument();
  });

  it('shows a link without a token as revoked without asking the server', async () => {
    useSearchMock.mockReturnValue({});
    renderWithProviders(<InvitePage />);
    expect(
      await screen.findByRole('heading', { name: 'Invitation revoked' }),
    ).toBeInTheDocument();
    expect(fetchPreviewMock).not.toHaveBeenCalled();
  });

  it('has no axe violations on the valid card', async () => {
    const { container } = renderWithProviders(<InvitePage />);
    await screen.findByRole('heading', { name: "You're invited" });
    expect(await axe(container)).toHaveNoViolations();
  });
});
