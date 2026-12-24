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

import type { MetaBusiness } from './connected-accounts-api.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const P = SETTINGS_KEYS.panels.connectedAccounts.page;
const D = SETTINGS_KEYS.panels.connectedAccounts.detail;

const {
  useBusinessesMock,
  useAdAccountsMock,
  disconnectMutateAsync,
  pauseMutateAsync,
  reconnectMutate,
  navigateMock,
  notifyInfoMock,
  notifySuccessMock,
} = vi.hoisted(() => ({
  useBusinessesMock: vi.fn(),
  useAdAccountsMock: vi.fn(),
  disconnectMutateAsync: vi.fn(),
  pauseMutateAsync: vi.fn(),
  reconnectMutate: vi.fn(),
  navigateMock: vi.fn(),
  notifyInfoMock: vi.fn(),
  notifySuccessMock: vi.fn(),
}));

vi.mock('./useConnectedAccounts.ts', () => ({
  useBusinesses: useBusinessesMock,
  useAdAccounts: useAdAccountsMock,
  useAccountAutomationCounts: (id: string) => ({
    data: id === 'acc_1' ? { live: 1, total: 3 } : undefined,
  }),
  useDisconnectAccount: () => ({ mutateAsync: disconnectMutateAsync }),
  useDisconnectBusiness: () => ({ mutateAsync: vi.fn() }),
  usePauseAccount: () => ({ mutateAsync: pauseMutateAsync }),
  useStartReconnect: () => ({ mutate: reconnectMutate, isPending: false }),
}));
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigateMock }));
vi.mock('@/shared/hooks/useMembers/index.ts', () => ({
  useMembers: () => ({ rows: [{ userId: 'u_ada', name: 'Ada Lovelace' }] }),
}));
vi.mock('@/shared/hooks/useMediaQuery/index.ts', () => ({
  MEDIA_QUERIES: { desktop: '(min-width: 48rem)' },
  useMediaQuery: () => true,
}));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { info: notifyInfoMock, success: notifySuccessMock, error: vi.fn() },
}));

import { ConnectedAccountsList } from './ConnectedAccountsList.tsx';

function account(id: string, name: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    name,
    pictureUrl: null,
    connectionStatus: 'active',
    isPaused: false,
    hasSendingStop: false,
    followers: null,
    ...overrides,
  };
}

const BUSINESS: MetaBusiness = {
  id: 'conn_1',
  businessId: 'biz_1',
  name: null,
  status: 'active',
  hasAdsAccess: false,
  connectedByUserId: 'u_ada',
  connectedAt: '2026-01-01T00:00:00.000Z',
  lastCheckError: null,
  accounts: [
    account('acc_1', 'studio', { followers: 1204 }),
    account('acc_2', 'shop', { isPaused: true }),
  ],
};

function businessesResult(overrides: Record<string, unknown> = {}) {
  return {
    data: [BUSINESS],
    isPending: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
    ...overrides,
  };
}

function setCanManage(value: boolean) {
  useAuthStore.setState({
    user: { id: 'u_me', email: 'me@example.test', role: 'user' },
    isAuthenticated: true,
  });
  useOrganizationStore.setState({
    organizationId: 'org_1',
    organizationSlug: 'acme',
    organizationType: 'TEAM',
    permissions: value ? ['channel-account:manage'] : [],
    permissionsResolved: true,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  useBusinessesMock.mockReturnValue(businessesResult());
  useAdAccountsMock.mockReturnValue({
    data: undefined,
    isPending: true,
    isError: false,
    refetch: vi.fn(),
  });
  disconnectMutateAsync.mockResolvedValue(undefined);
  pauseMutateAsync.mockResolvedValue(undefined);
  setCanManage(true);
});

describe('ConnectedAccountsList', () => {
  it('shows a skeleton while the list loads', () => {
    useBusinessesMock.mockReturnValue(
      businessesResult({ data: undefined, isPending: true }),
    );
    render(<ConnectedAccountsList />);
    expect(screen.getByTestId('connected-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('connected-ads')).not.toBeInTheDocument();
  });

  it('offers a retry when the list fails', async () => {
    const refetch = vi.fn();
    useBusinessesMock.mockReturnValue(
      businessesResult({ data: undefined, isError: true, refetch }),
    );
    render(<ConnectedAccountsList />);
    const error = screen.getByTestId('connected-error');
    expect(error).toHaveTextContent(copy(P.loadFailed));
    await userEvent.click(within(error).getByRole('button'));
    expect(refetch).toHaveBeenCalled();
  });

  it('shows the empty state with no businesses', () => {
    useBusinessesMock.mockReturnValue(businessesResult({ data: [] }));
    render(<ConnectedAccountsList />);
    expect(screen.getByTestId('connected-empty')).toHaveTextContent(copy(P.empty));
  });

  it('lists accounts with their chips and lets a manager connect more', async () => {
    const { container } = render(<ConnectedAccountsList />);
    const rows = screen.getAllByTestId('connected-account');
    expect(rows.map((row) => row.dataset.chip)).toEqual(['connected', 'paused']);
    expect(rows[1]).toHaveTextContent(copy(P.chip.paused));
    // The sub: display name · followers (when known) · automations ("—" until counted, D111).
    expect(rows[0]).toHaveTextContent(
      copy(P.rowFollowers, { count: 1204, formatted: '1,204' }),
    );
    expect(rows[0]).toHaveTextContent(
      copy(P.rowAutomations, { count: 3, formatted: '3' }),
    );
    expect(rows[1]).not.toHaveTextContent(/follower/);
    expect(rows[1]).toHaveTextContent(copy(D.pausedSub));
    // The business row names who connected it by first name, as the design does.
    expect(screen.getByTestId('connected-business')).toHaveTextContent('Ada');
    expect(screen.getByTestId('connected-business')).not.toHaveTextContent('Lovelace');
    expect(screen.getByTestId('connected-meta-check')).toHaveTextContent(copy(P.checkOk));
    await userEvent.click(screen.getByTestId('connected-connect-more'));
    expect(navigateMock).toHaveBeenCalledWith({ href: '/organization/acme/connect' });
    expect(screen.getByTestId('connected-ads-allow')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says a paused account is paused and counts nothing, then counts again (AU-S1)', () => {
    const withAccounts = (...accounts: ReturnType<typeof account>[]) =>
      useBusinessesMock.mockReturnValue(
        businessesResult({ data: [{ ...BUSINESS, accounts }] }),
      );
    const uncounted = account('acc_2', 'shop');
    withAccounts(
      account('acc_1', 'studio', { followers: 1204, isPaused: true }),
      uncounted,
    );
    const { rerender } = render(<ConnectedAccountsList />);
    const counted = copy(P.rowAutomations, { count: 3, formatted: '3' });
    const [paused, other] = screen.getAllByTestId('connected-account');
    expect(paused).toHaveTextContent(copy(P.chip.paused));
    expect(paused).toHaveTextContent(copy(D.pausedSub));
    expect(paused).toHaveTextContent('1,204');
    expect(paused).not.toHaveTextContent(counted);
    expect(other).toHaveTextContent(copy(P.rowAutomationsUnknown));

    withAccounts(account('acc_1', 'studio', { followers: 1204 }), uncounted);
    rerender(<ConnectedAccountsList />);
    const [resumed] = screen.getAllByTestId('connected-account');
    expect(resumed).toHaveTextContent(counted);
    expect(resumed).not.toHaveTextContent(copy(D.pausedSub));
  });

  it('is read-only for a member', () => {
    setCanManage(false);
    render(<ConnectedAccountsList />);
    expect(screen.queryByTestId('connected-connect-more')).not.toBeInTheDocument();
    expect(screen.queryByTestId('connected-account-menu')).not.toBeInTheDocument();
    expect(screen.queryByTestId('connected-business-menu')).not.toBeInTheDocument();
    expect(screen.queryByTestId('connected-ads-allow')).not.toBeInTheDocument();
    expect(screen.getByText(copy(P.memberNote))).toBeInTheDocument();
  });

  it('disconnects an account after the confirm', async () => {
    const user = userEvent.setup();
    render(<ConnectedAccountsList />);
    await user.click(
      screen.getByRole('button', { name: copy(P.more, { name: 'studio' }) }),
    );
    await user.click(await screen.findByTestId('connected-account-menu-disconnect'));
    const confirm = await screen.findByTestId('connected-disconnect-confirm');
    expect(confirm).toHaveTextContent(copy(P.disconnectTitle, { name: 'studio' }));
    expect(confirm).toHaveTextContent("broadcasts that haven't finished are cancelled");
    await user.click(within(confirm).getByTestId('connected-disconnect-confirm-confirm'));
    expect(disconnectMutateAsync).toHaveBeenCalledWith('acc_1');
    await waitFor(() =>
      expect(notifySuccessMock).toHaveBeenCalledWith(
        copy(P.disconnected, { name: 'studio' }),
      ),
    );
  });

  it('names every account of a business by its "@" handle in the disconnect confirm', async () => {
    useBusinessesMock.mockReturnValue(
      businessesResult({
        data: [
          {
            ...BUSINESS,
            accounts: [account('acc_1', '@studio'), account('acc_2', 'side.shop')],
          },
          {
            ...BUSINESS,
            id: 'conn_2',
            businessId: 'biz_2',
            accounts: [account('acc_3', 'more')],
          },
        ],
      }),
    );
    const user = userEvent.setup();
    render(<ConnectedAccountsList />);
    const [firstMenu] = screen.getAllByTestId('connected-business-menu');
    if (!firstMenu) throw new Error('no business menu');
    await user.click(firstMenu);
    await user.click(await screen.findByTestId('connected-business-menu-disconnect'));
    const confirm = await screen.findByTestId('connected-business-disconnect-confirm');
    expect(confirm).toHaveTextContent(copy(P.bizBody, { names: '@studio, @side.shop' }));
    expect(confirm).toHaveTextContent("broadcasts that haven't finished are cancelled");
  });

  it('names the Meta business in its row and disconnect confirm once the API sends it', async () => {
    useBusinessesMock.mockReturnValue(
      businessesResult({
        data: [
          { ...BUSINESS, name: 'Glow Studio Ltd' },
          {
            ...BUSINESS,
            id: 'conn_2',
            businessId: 'biz_2',
            accounts: [account('acc_3', 'more')],
          },
        ],
      }),
    );
    const user = userEvent.setup();
    render(<ConnectedAccountsList />);
    expect(screen.getByText('Glow Studio Ltd')).toBeInTheDocument();
    const [firstMenu] = screen.getAllByTestId('connected-business-menu');
    if (!firstMenu) throw new Error('no business menu');
    await user.click(firstMenu);
    await user.click(await screen.findByTestId('connected-business-menu-disconnect'));
    const confirm = await screen.findByTestId('connected-business-disconnect-confirm');
    expect(confirm).toHaveTextContent(copy(P.bizTitleNamed, { name: 'Glow Studio Ltd' }));
  });

  it('refuses to disconnect the last account', async () => {
    useBusinessesMock.mockReturnValue(
      businessesResult({
        data: [{ ...BUSINESS, accounts: [account('acc_1', 'studio')] }],
      }),
    );
    const user = userEvent.setup();
    render(<ConnectedAccountsList />);
    await user.click(screen.getByTestId('connected-account-menu'));
    await user.click(await screen.findByTestId('connected-account-menu-disconnect'));
    expect(notifyInfoMock).toHaveBeenCalledWith(copy(P.lastAccount));
    expect(screen.queryByTestId('connected-disconnect-confirm')).not.toBeInTheDocument();
  });

  it('lists the ad accounts once the login has ads access', () => {
    useBusinessesMock.mockReturnValue(
      businessesResult({
        data: [{ ...BUSINESS, name: 'Nora Atelier', hasAdsAccess: true }],
      }),
    );
    useAdAccountsMock.mockReturnValue({
      data: [
        { id: 'act_1', name: 'Spring sale', isActive: true, automationsCount: 0 },
        { id: 'act_2', name: 'Old promo', isActive: false, automationsCount: 2 },
      ],
      isPending: false,
      isError: false,
      refetch: vi.fn(),
    });
    render(<ConnectedAccountsList />);
    const ads = screen.getAllByTestId('connected-ad-account');
    expect(ads[0]).toHaveTextContent(copy(P.adActive));
    expect(ads[1]).toHaveTextContent(copy(P.adDisabled));
    expect(ads[0]).toHaveTextContent(copy(P.adUnused, { business: 'Nora Atelier' }));
    expect(ads[1]).toHaveTextContent(
      copy(P.adUsed, { count: 2, formatted: '2', business: 'Nora Atelier' }),
    );
    expect(screen.getByTestId('connected-ads-manage')).toHaveAttribute(
      'target',
      '_blank',
    );
  });
});
