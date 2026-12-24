import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import type { AccountDetail } from './connected-accounts-api.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const D = SETTINGS_KEYS.panels.connectedAccounts.detail;
const P = SETTINGS_KEYS.panels.connectedAccounts.page;

const {
  useAccountDetailMock,
  useBusinessesMock,
  disconnectMutateAsync,
  pauseMutateAsync,
  reconnectMutate,
  saveSettingsMutate,
  navigateMock,
  notifySuccessMock,
  notifyInfoMock,
  notifyErrorMock,
} = vi.hoisted(() => ({
  useAccountDetailMock: vi.fn(),
  useBusinessesMock: vi.fn(),
  disconnectMutateAsync: vi.fn(),
  pauseMutateAsync: vi.fn(),
  reconnectMutate: vi.fn(),
  saveSettingsMutate: vi.fn(),
  navigateMock: vi.fn(),
  notifySuccessMock: vi.fn(),
  notifyInfoMock: vi.fn(),
  notifyErrorMock: vi.fn(),
}));

const automationCounts = vi.hoisted(() => ({
  value: { live: 2, total: 5 } as { live: number; total: number | null },
}));
vi.mock('./useConnectedAccounts.ts', () => ({
  useAccountDetail: useAccountDetailMock,
  useBusinesses: useBusinessesMock,
  useAccountAutomationCounts: () => ({ data: automationCounts.value }),
  useDisconnectAccount: () => ({ mutateAsync: disconnectMutateAsync }),
  usePauseAccount: () => ({ mutateAsync: pauseMutateAsync, isPending: false }),
  useStartReconnect: () => ({ mutate: reconnectMutate, isPending: false }),
  useSaveReplySettings: () => ({ mutate: saveSettingsMutate, isPending: false }),
}));
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigateMock }));
vi.mock('@/shared/hooks/useMediaQuery/index.ts', () => ({
  MEDIA_QUERIES: { desktop: '(min-width: 48rem)' },
  useMediaQuery: () => true,
}));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { success: notifySuccessMock, info: notifyInfoMock, error: notifyErrorMock },
}));

import { ConnectedAccountDetail } from './ConnectedAccountDetail.tsx';

const ACCOUNT: AccountDetail = {
  id: 'acc_1',
  name: 'Studio',
  handle: 'studio',
  followers: 1200,
  connectionStatus: 'active',
  connectionId: 'conn_1',
  connectionStatusOfBusiness: 'active',
  isPaused: false,
  hasSendingStop: false,
  stopReason: null,
  connectedAt: '2026-01-01T00:00:00.000Z',
  lastSyncedAt: null,
  markSeen: true,
  handOver: true,
  quietHours: false,
};

function detailResult(overrides: Record<string, unknown> = {}) {
  return {
    data: ACCOUNT,
    isPending: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
    ...overrides,
  };
}

/** One business sharing `count` accounts, as `useBusinesses` answers it. */
function businessesResult(count: number) {
  const accounts = Array.from({ length: count }, (_, index) => ({ id: `acc_${index}` }));
  const answer = { data: [{ id: 'conn_1', accounts }], isError: false };
  return { ...answer, refetch: vi.fn().mockResolvedValue(answer) };
}

function setCanManage(value: boolean) {
  useAuthStore.setState({
    user: { id: 'u_me', email: 'me@example.test', role: 'user' },
    isAuthenticated: true,
  });
  useOrganizationStore.setState({
    organizationId: 'org_1',
    organizationType: 'TEAM',
    permissions: value ? ['channel-account:manage'] : [],
    permissionsResolved: true,
  });
}

const renderHeader = (handle: string | null) => (
  <h2 data-testid="detail-header">{handle ?? 'loading'}</h2>
);

beforeEach(() => {
  vi.resetAllMocks();
  automationCounts.value = { live: 2, total: 5 };
  useAccountDetailMock.mockReturnValue(detailResult());
  useBusinessesMock.mockReturnValue(businessesResult(2));
  disconnectMutateAsync.mockResolvedValue(undefined);
  pauseMutateAsync.mockResolvedValue(undefined);
  setCanManage(true);
});

describe('ConnectedAccountDetail', () => {
  it('shows a skeleton while the account loads', () => {
    useAccountDetailMock.mockReturnValue(
      detailResult({ data: undefined, isPending: true }),
    );
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    expect(screen.getByTestId('connected-detail-loading')).toBeInTheDocument();
    expect(screen.getByTestId('detail-header')).toHaveTextContent('loading');
  });

  it('offers a retry when the account fails to load', async () => {
    const refetch = vi.fn();
    useAccountDetailMock.mockReturnValue(
      detailResult({ data: undefined, isError: true, refetch }),
    );
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    expect(screen.getByText(copy(D.loadFailed))).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('retry-button'));
    expect(refetch).toHaveBeenCalled();
  });

  it('shows the status, replies and danger zone to a manager', async () => {
    const { container } = render(
      <ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />,
    );
    expect(screen.getByTestId('detail-header')).toHaveTextContent('@studio');
    expect(screen.getByTestId('connected-detail-status')).toHaveTextContent(
      copy(D.okTitle),
    );
    // The design offers Reconnect on a healthy account too (H:7806), and says when it synced.
    expect(screen.getByTestId('connected-detail-reconnect')).toBeInTheDocument();
    expect(screen.getByTestId('connected-detail-status')).toHaveTextContent(
      /Synced .* · 2 of 5 automations live/,
    );
    expect(screen.getByRole('switch', { name: copy(D.markSeen) })).toBeChecked();
    expect(screen.getByTestId('connected-detail-danger')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each([5, null])(
    'shows no live number while the account is paused, and it again once resumed (AU-S1; total %s)',
    (total) => {
      // 2 answer by their dates: over 100 automations the total is unknown, and 2 stood in for it.
      automationCounts.value = { live: 2, total };
      useOrganizationStore.setState({ organizationSlug: 'acme' });
      useAccountDetailMock.mockReturnValue(
        detailResult({ data: { ...ACCOUNT, isPaused: true } }),
      );
      const page = <ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />;
      const { rerender } = render(page);
      const status = screen.getByTestId('connected-detail-status');
      const automations = screen.getByTestId('connected-detail-automations');
      expect(status).toHaveTextContent(copy(D.pausedSub));
      expect(status).not.toHaveTextContent(/live/);
      expect(automations).not.toHaveTextContent('2');
      expect(automations).toHaveTextContent(
        total === null
          ? copy(P.rowAutomationsUnknown)
          : copy(D.automations, { count: total }),
      );

      useAccountDetailMock.mockReturnValue(detailResult());
      rerender(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
      expect(status).not.toHaveTextContent(copy(D.pausedSub));
      expect(status).toHaveTextContent(total === null ? copy(D.okTitle) : /2 of 5/);
    },
  );

  it('says when the profile last synced, not when it was connected', () => {
    useAccountDetailMock.mockReturnValue(
      detailResult({
        data: {
          ...ACCOUNT,
          lastSyncedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
        },
      }),
    );
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    expect(screen.getByTestId('connected-detail-status')).toHaveTextContent(
      /Synced 5m ago/,
    );
  });

  it('writes one "@" when the handle already carries it', () => {
    useAccountDetailMock.mockReturnValue(
      detailResult({ data: { ...ACCOUNT, handle: '@studio' } }),
    );
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    expect(screen.getByTestId('detail-header')).toHaveTextContent(/^@studio$/);
    expect(screen.getByTestId('connected-detail-status')).toHaveTextContent('ST');
  });

  it('is read-only for a member', () => {
    setCanManage(false);
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    expect(screen.queryByTestId('connected-detail-pause')).not.toBeInTheDocument();
    expect(screen.queryByTestId('connected-detail-danger')).not.toBeInTheDocument();
    expect(screen.getByTestId('connected-detail-mark-seen')).toBeDisabled();
    expect(screen.getByTestId('connected-detail-hand-over')).toBeDisabled();
  });

  it('offers a reconnect when the connection is broken', async () => {
    useAccountDetailMock.mockReturnValue(
      detailResult({ data: { ...ACCOUNT, connectionStatusOfBusiness: 'error' } }),
    );
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    expect(screen.getByTestId('connected-detail-status')).toHaveTextContent(
      copy(D.badTitle),
    );
    await userEvent.click(screen.getByTestId('connected-detail-reconnect'));
    expect(reconnectMutate).toHaveBeenCalledWith('conn_1');
  });

  it('says Needs attention with the fix when Instagram blocks its messages (bug 12)', () => {
    useAccountDetailMock.mockReturnValue(
      detailResult({
        data: { ...ACCOUNT, hasSendingStop: true, stopReason: 'access_off' },
      }),
    );
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    const status = screen.getByTestId('connected-detail-status');
    expect(status).toHaveTextContent(copy(D.stopTitle));
    expect(status).toHaveTextContent(copy(D.stopTag));
    expect(status).toHaveTextContent(copy(D.stopAccessOff));
    expect(status).not.toHaveTextContent(copy(D.okTag));
  });

  it.each([
    ['login_expired', D.stopReconnect],
    ['wrong_permission', D.stopReconnect],
    ['account_not_shared', D.stopReconnect],
    ['too_fast', D.stopOther],
    [null, D.stopOther],
  ])('words a %s stop as its own reason line', (stopReason, key) => {
    useAccountDetailMock.mockReturnValue(
      detailResult({ data: { ...ACCOUNT, hasSendingStop: true, stopReason } }),
    );
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    expect(screen.getByTestId('connected-detail-status')).toHaveTextContent(copy(key));
  });

  it('keeps Paused and Needs reconnecting ahead of a sending stop', () => {
    useAccountDetailMock.mockReturnValue(
      detailResult({
        data: {
          ...ACCOUNT,
          isPaused: true,
          hasSendingStop: true,
          stopReason: 'access_off',
        },
      }),
    );
    const { unmount } = render(
      <ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />,
    );
    expect(screen.getByTestId('connected-detail-status')).toHaveTextContent(
      copy(D.pausedTitle),
    );
    unmount();
    useAccountDetailMock.mockReturnValue(
      detailResult({
        data: { ...ACCOUNT, connectionStatus: 'error', hasSendingStop: true },
      }),
    );
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    expect(screen.getByTestId('connected-detail-status')).toHaveTextContent(
      copy(D.badTitle),
    );
  });

  it('pauses the account and saves "mark chats as read"', async () => {
    const user = userEvent.setup();
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    await user.click(screen.getByTestId('connected-detail-pause'));
    expect(pauseMutateAsync).toHaveBeenCalledWith({ id: 'acc_1', pause: true });
    await waitFor(() =>
      expect(notifySuccessMock).toHaveBeenCalledWith(copy(P.paused, { name: '@studio' })),
    );
    await user.click(screen.getByTestId('connected-detail-mark-seen'));
    expect(saveSettingsMutate).toHaveBeenCalledWith(
      { id: 'acc_1', settings: { markSeen: false } },
      expect.any(Object),
    );
  });

  it('saves the hand-over and quiet-hours switches to the account settings', async () => {
    const user = userEvent.setup();
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    expect(screen.getByTestId('connected-detail-hand-over')).toBeChecked();
    expect(screen.getByTestId('connected-detail-quiet-hours')).not.toBeChecked();
    await user.click(screen.getByTestId('connected-detail-hand-over'));
    expect(saveSettingsMutate).toHaveBeenCalledWith(
      { id: 'acc_1', settings: { handOver: false } },
      expect.any(Object),
    );
    await user.click(screen.getByTestId('connected-detail-quiet-hours'));
    expect(saveSettingsMutate).toHaveBeenCalledWith(
      { id: 'acc_1', settings: { quietHours: true } },
      expect.any(Object),
    );
  });

  it('disconnects after the confirm and goes back to the list', async () => {
    const user = userEvent.setup();
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    await user.click(screen.getByTestId('connected-detail-disconnect'));
    const confirm = await screen.findByTestId('connected-detail-disconnect-confirm');
    expect(confirm).toHaveTextContent("broadcasts that haven't finished are cancelled");
    await user.click(
      within(confirm).getByTestId('connected-detail-disconnect-confirm-confirm'),
    );
    expect(disconnectMutateAsync).toHaveBeenCalledWith('acc_1');
    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith(
        expect.objectContaining({
          hash: 'settings/organization/connected-accounts',
          replace: true,
        }),
      ),
    );
  });

  it('keeps the last account: the list’s notice, no confirm (bug 13)', async () => {
    useBusinessesMock.mockReturnValue(businessesResult(1));
    const user = userEvent.setup();
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    await user.click(screen.getByTestId('connected-detail-disconnect'));
    await waitFor(() =>
      expect(notifyInfoMock).toHaveBeenCalledExactlyOnceWith(copy(P.lastAccount)),
    );
    expect(screen.queryByTestId('connected-detail-disconnect-confirm')).toBeNull();
    expect(disconnectMutateAsync).not.toHaveBeenCalled();
  });

  it('counts the accounts as they are now, not as last loaded (bug 13)', async () => {
    useBusinessesMock.mockReturnValue({
      ...businessesResult(2),
      refetch: businessesResult(1).refetch,
    });
    const user = userEvent.setup();
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    await user.click(screen.getByTestId('connected-detail-disconnect'));
    await waitFor(() =>
      expect(notifyInfoMock).toHaveBeenCalledExactlyOnceWith(copy(P.lastAccount)),
    );
    expect(screen.queryByTestId('connected-detail-disconnect-confirm')).toBeNull();
  });

  it('offers nothing when the accounts cannot be read, even with an older list at hand (bug 13)', async () => {
    const older = businessesResult(2);
    older.refetch.mockResolvedValueOnce({ data: older.data, isError: true });
    useBusinessesMock.mockReturnValue(older);
    const user = userEvent.setup();
    render(<ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />);
    await user.click(screen.getByTestId('connected-detail-disconnect'));
    await waitFor(() =>
      expect(notifyErrorMock).toHaveBeenCalledExactlyOnceWith(copy(P.loadFailed)),
    );
    expect(screen.queryByTestId('connected-detail-disconnect-confirm')).toBeNull();

    // Asked again once the read works, it opens the confirm.
    await user.click(screen.getByTestId('connected-detail-disconnect'));
    expect(
      await screen.findByTestId('connected-detail-disconnect-confirm'),
    ).toBeInTheDocument();
  });

  it('is busy while it reads, and says nothing once the page is left (bug 13)', async () => {
    const reading = Promise.withResolvers<unknown>();
    const slow = businessesResult(1);
    slow.refetch.mockReturnValue(reading.promise);
    useBusinessesMock.mockReturnValue(slow);
    const user = userEvent.setup();
    const { unmount } = render(
      <ConnectedAccountDetail id="acc_1" renderHeader={renderHeader} />,
    );
    const button = screen.getByTestId('connected-detail-disconnect');
    await user.click(button);
    expect(button).toBeDisabled();
    await user.click(button);
    expect(slow.refetch).toHaveBeenCalledTimes(1);
    unmount();
    reading.resolve({ data: slow.data, isError: false });
    await reading.promise;
    expect(notifyInfoMock).not.toHaveBeenCalled();
  });
});
