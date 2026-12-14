import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import type { AuthUser } from '@/shared/auth/types.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import type * as StepUpModule from '@/shared/components/StepUpDialog/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const {
  deleteAccount,
  forceLogout,
  notifySuccess,
  notifyError,
  useMeContextMock,
  copyTextMock,
  useSignInWorkspaceMock,
} = vi.hoisted(() => ({
  deleteAccount: vi.fn(),
  forceLogout: vi.fn(),
  notifySuccess: vi.fn(),
  notifyError: vi.fn(),
  useMeContextMock: vi.fn(),
  copyTextMock: vi.fn(),
  useSignInWorkspaceMock: vi.fn(),
}));

vi.mock('@/shared/api/auth-api.ts', () => ({ authApi: { deleteAccount } }));
vi.mock('@/shared/auth/token.ts', () => ({ getAccessToken: () => 'test-token' }));
vi.mock('@/shared/auth/service.ts', () => ({ forceLogout }));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { success: notifySuccess, error: notifyError, info: vi.fn() },
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: useMeContextMock,
}));
vi.mock('@/lib/sensitive-clipboard.ts', () => ({ copyText: copyTextMock }));
vi.mock('@/shared/hooks/useSignInWorkspace/index.ts', () => ({
  useSignInWorkspace: useSignInWorkspaceMock,
}));
// The re-auth card has its own suite.
vi.mock('@/shared/components/StepUpDialog/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof StepUpModule>()),
  StepUpDialog: ({ open }: { open: boolean }) =>
    open ? <div data-testid="change-email-step-up" /> : null,
}));
// The privacy card has its own suite.
vi.mock('./AccountPrivacyCard/index.ts', () => ({ AccountPrivacyCard: () => null }));

import { AccountPanel } from './AccountPanel.tsx';

const A = SETTINGS_KEYS.panels.account;

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const USER = { id: 'usr_1', email: 'you@acme.test', role: 'user' } as AuthUser;

function inWorkspace(type: 'TEAM' | 'PERSONAL', role: string, verified = true) {
  useMeContextMock.mockReturnValue({
    data: {
      user: { email: 'you@acme.test', isEmailVerified: verified },
      activeOrganization: { name: 'Acme', type },
      myRoles: [{ id: 'rol_1', name: role, tone: 'sky', isSystem: true }],
    },
  });
}

function renderPanel() {
  return renderWithProviders(<AccountPanel />, {
    initialEntries: ['/#settings/account/account'],
  });
}

describe('AccountPanel', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    deleteAccount.mockResolvedValue(undefined);
    copyTextMock.mockResolvedValue(true);
    useSignInWorkspaceMock.mockReturnValue({
      organizations: [],
      pinnedId: null,
      canChoose: false,
      choose: vi.fn(),
    });
    inWorkspace('TEAM', 'Editor');
    useAuthStore.setState({ user: USER });
  });
  afterEach(() => useAuthStore.getState().clearAuth());

  it('renders account information and the danger zone', async () => {
    renderPanel();
    expect(await screen.findByTestId('settings-section-account')).toBeInTheDocument();
    expect(screen.getByTestId('danger-zone')).toBeInTheDocument();
    expect(screen.getByTestId('account-delete')).toBeInTheDocument();
    expect(screen.getByText('you@acme.test')).toBeInTheDocument();
    expect(screen.getByText('usr_1')).toBeInTheDocument();
    // Verified email, and the main role in the active workspace.
    expect(screen.getByText(copy(A.verified))).toBeInTheDocument();
    expect(screen.getByText('Editor')).toBeInTheDocument();
    expect(screen.getByText(copy(A.roleIn, { workspace: 'Acme' }))).toBeInTheDocument();
  });

  it('drops the Verified tag for an unverified email', async () => {
    inWorkspace('TEAM', 'Editor', false);
    renderPanel();
    await screen.findByTestId('settings-section-account');
    expect(screen.queryByText(copy(A.verified))).not.toBeInTheDocument();
  });

  it('copies the account ID and says so', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(await screen.findByTestId('account-copy-id'));
    expect(copyTextMock).toHaveBeenCalledWith('usr_1');
    await waitFor(() => expect(notifySuccess).toHaveBeenCalledWith(copy(A.copied)));
  });

  it('opens the change-email flow on its re-auth step', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(await screen.findByTestId('account-change-email'));
    expect(await screen.findByTestId('change-email-step-up')).toBeInTheDocument();
  });

  it('hides the workspace-at-sign-in card without a team workspace', async () => {
    renderPanel();
    await screen.findByTestId('settings-section-account');
    expect(screen.queryByTestId('sign-in-workspace-card')).not.toBeInTheDocument();
  });

  it('offers the workspace-at-sign-in chips even with one workspace', async () => {
    const choose = vi.fn();
    useSignInWorkspaceMock.mockReturnValue({
      organizations: [{ id: 'org_a', name: 'Acme' }],
      pinnedId: null,
      canChoose: false,
      choose,
    });
    const user = userEvent.setup();
    renderPanel();
    const card = await screen.findByTestId('sign-in-workspace-card');
    expect(
      within(card).getByTestId('sign-in-workspace-option-automatic'),
    ).toHaveAttribute('aria-pressed', 'true');
    await user.click(within(card).getByTestId('sign-in-workspace-option-org_a'));
    expect(choose).toHaveBeenCalledWith('org_a');
    // The chip already chosen does not save again.
    await user.click(within(card).getByTestId('sign-in-workspace-option-automatic'));
    expect(choose).toHaveBeenCalledTimes(1);
  });

  it('has no accessibility violations', async () => {
    const { container } = renderPanel();
    await screen.findByTestId('settings-section-account');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('deletes via DELETE /users/me and tears down the session on confirm', async () => {
    const user = userEvent.setup();
    renderPanel();

    await user.click(await screen.findByTestId('account-delete'));
    await user.click(await screen.findByTestId('account-delete-confirm-confirm'));

    // Real API call — not a fake success toast.
    await waitFor(() => expect(deleteAccount).toHaveBeenCalledWith('test-token'));
    expect(forceLogout).toHaveBeenCalledTimes(1);
    expect(notifySuccess).toHaveBeenCalledWith(copy(A.deleted));
  });

  it('surfaces an error and keeps the session when deletion fails', async () => {
    const user = userEvent.setup();
    deleteAccount.mockRejectedValueOnce(new Error('Account deletion failed (500)'));
    renderPanel();

    await user.click(await screen.findByTestId('account-delete'));
    await user.click(await screen.findByTestId('account-delete-confirm-confirm'));

    await waitFor(() => expect(notifyError).toHaveBeenCalledTimes(1));
    expect(forceLogout).not.toHaveBeenCalled();
    expect(notifySuccess).not.toHaveBeenCalled();
  });

  // The owner of a team workspace must transfer or delete it first (L39).
  it('sends the owner of a team workspace to General instead of deleting', async () => {
    inWorkspace('TEAM', 'Owner');
    const user = userEvent.setup();
    const { router } = renderPanel();

    expect(
      await screen.findByText(copy(A.deleteOwnerSub, { workspace: 'Acme' })),
    ).toBeInTheDocument();
    await user.click(screen.getByTestId('account-delete'));
    expect(await screen.findByTestId('account-delete-block')).toBeInTheDocument();
    expect(screen.queryByTestId('account-delete-confirm')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('account-delete-block-confirm'));
    await waitFor(() =>
      expect(router.state.location.hash).toBe('settings/organization/general'),
    );
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it('lets the owner of a personal workspace delete the account directly', async () => {
    inWorkspace('PERSONAL', 'Owner');
    const user = userEvent.setup();
    renderPanel();
    await user.click(await screen.findByTestId('account-delete'));
    expect(await screen.findByTestId('account-delete-confirm')).toBeInTheDocument();
    expect(screen.queryByTestId('account-delete-block')).not.toBeInTheDocument();
  });
});
