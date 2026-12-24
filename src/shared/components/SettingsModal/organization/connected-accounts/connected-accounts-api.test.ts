import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  isOtherBrowserGrant,
  takeConnectReturn,
} from '@/shared/channel-connect/connect-return.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  accountChip,
  accountCount,
  atHandle,
  type ConnectedAccount,
  getAccount,
  getAccountAutomationCounts,
  handleInitials,
  isLastAccount,
  listAdAccounts,
  listBusinesses,
  type MetaBusiness,
  needsAttention,
  saveReplySettings,
  startReconnect,
} from './connected-accounts-api.ts';

const getMock = vi.fn();
const patchMock = vi.fn();
const postMock = vi.fn();

vi.mock('@/core/http/fetch-client.ts', () => ({
  apiClient: {
    get: (...args: unknown[]) => getMock(...args),
    patch: (...args: unknown[]) => patchMock(...args),
    post: (...args: unknown[]) => postMock(...args),
    delete: vi.fn(),
  },
}));

function account(overrides: Partial<ConnectedAccount> = {}): ConnectedAccount {
  return {
    id: 'cha_1',
    name: 'nora.prints',
    pictureUrl: null,
    connectionStatus: 'connected',
    isPaused: false,
    hasSendingStop: false,
    followers: null,
    ...overrides,
  };
}

function business(overrides: Partial<MetaBusiness> = {}): MetaBusiness {
  return {
    id: 'chc_1',
    businessId: '123',
    name: null,
    status: 'connected',
    hasAdsAccess: false,
    connectedByUserId: null,
    connectedAt: '2026-12-02T00:00:00.000Z',
    lastCheckError: null,
    accounts: [account()],
    ...overrides,
  };
}

describe('connected-accounts-api', () => {
  beforeEach(() => {
    getMock.mockReset();
    patchMock.mockReset();
  });

  it('joins each connection account to its summary and drops revoked ones', async () => {
    getMock.mockImplementation((url: string) =>
      Promise.resolve(
        url.endsWith('/channel-connections')
          ? {
              data: [
                {
                  id: 'chc_1',
                  client_business_id: '123',
                  status: 'connected',
                  has_ads_access: true,
                  connected_by_user_id: 'usr_1',
                  connected_at: '2026-12-02T00:00:00.000Z',
                  last_check_error: null,
                  channel_accounts: [
                    { id: 'cha_1', display_name: 'Nora', connection_status: 'connected' },
                    { id: 'cha_2', display_name: 'Old', connection_status: 'revoked' },
                  ],
                },
              ],
            }
          : {
              data: [
                {
                  id: 'cha_1',
                  display_name: 'Nora',
                  connection_status: 'connected',
                  channel_connection_id: 'chc_1',
                  is_paused: true,
                  has_sending_stop: true,
                },
              ],
            },
      ),
    );
    const [first] = await listBusinesses();
    expect(first?.accounts).toHaveLength(1);
    expect(first?.accounts[0]).toMatchObject({ id: 'cha_1', isPaused: true });
    expect(first?.hasAdsAccess).toBe(true);
    expect(first?.name).toBeNull();
    expect(first?.accounts[0]?.followers).toBeNull();
  });

  it('reads the business name and each row follower count', async () => {
    getMock.mockImplementation((url: string) =>
      Promise.resolve(
        url.endsWith('/channel-connections')
          ? {
              data: [
                {
                  id: 'chc_1',
                  client_business_id: '123',
                  business_name: 'Nora Atelier',
                  status: 'connected',
                  has_ads_access: false,
                  connected_at: '2026-12-02T00:00:00.000Z',
                  channel_accounts: [
                    { id: 'cha_1', display_name: 'Nora', connection_status: 'connected' },
                  ],
                },
              ],
            }
          : {
              data: [
                {
                  id: 'cha_1',
                  display_name: 'Nora',
                  connection_status: 'connected',
                  channel_connection_id: 'chc_1',
                  is_paused: false,
                  has_sending_stop: false,
                  instagram: {
                    message_access: { status: 'on', checked_at: null },
                    followers_count: 1204,
                  },
                },
              ],
            },
      ),
    );
    const [first] = await listBusinesses();
    expect(first?.name).toBe('Nora Atelier');
    expect(first?.accounts[0]?.followers).toBe(1204);
  });

  it('reads how many automations use each ad account', async () => {
    getMock.mockResolvedValue({
      data: [
        { ad_account_id: '1', name: 'Shop ads', account_status: 1, automations_count: 2 },
        { ad_account_id: '2', name: null, account_status: 2, automations_count: 0 },
      ],
    });
    await expect(listAdAccounts('chc_1')).resolves.toEqual([
      { id: '1', name: 'Shop ads', isActive: true, automationsCount: 2 },
      { id: '2', name: '2', isActive: false, automationsCount: 0 },
    ]);
  });

  it('reads the handle and the mark-seen setting from the account', async () => {
    getMock.mockResolvedValue({
      data: {
        id: 'cha_1',
        display_name: 'Nora',
        connection_status: 'connected',
        channel_connection: { id: 'chc_1', status: 'connected' },
        is_paused: false,
        connected_at: '2026-12-02T00:00:00.000Z',
        instagram: {
          username: 'nora.prints',
          followers_count: 880,
          profile_synced_at: '2026-12-10T08:00:00.000Z',
          settings: {
            is_mark_seen_after_reply_enabled: false,
            is_hand_over_enabled: false,
            is_quiet_hours_enabled: true,
          },
        },
      },
    });
    const detail = await getAccount('cha_1');
    expect(detail.handle).toBe('nora.prints');
    expect(detail.lastSyncedAt).toBe('2026-12-10T08:00:00.000Z');
    expect(detail.markSeen).toBe(false);
    expect(detail.handOver).toBe(false);
    expect(detail.quietHours).toBe(true);
  });

  it('defaults hand-over on and quiet hours off when the settings are missing', async () => {
    getMock.mockResolvedValue({
      data: {
        id: 'cha_1',
        display_name: 'Nora',
        connection_status: 'connected',
        channel_connection: { id: 'chc_1', status: 'connected' },
        is_paused: false,
        connected_at: '2026-12-02T00:00:00.000Z',
        instagram: null,
      },
    });
    const detail = await getAccount('cha_1');
    expect(detail.lastSyncedAt).toBeNull();
    expect(detail.handOver).toBe(true);
    expect(detail.quietHours).toBe(false);
  });

  it.each([
    [
      { active_stop: { lane: 'all', reason: 'access_off', stop_until: null } },
      true,
      'access_off',
    ],
    [{ is_suspended: true }, true, null],
    [{ plan_stop_reason: 'over_limit' }, true, null],
    [{ is_suspended: false, plan_stop_reason: null, active_stop: null }, false, null],
    [{}, false, null],
  ])(
    'reads the sending stop from %o (bug 12)',
    async (stop, hasSendingStop, stopReason) => {
      getMock.mockResolvedValue({
        data: {
          id: 'cha_1',
          display_name: 'Nora',
          connection_status: 'connected',
          channel_connection: { id: 'chc_1', status: 'connected' },
          is_paused: false,
          connected_at: '2026-12-02T00:00:00.000Z',
          instagram: null,
          ...stop,
        },
      });
      const detail = await getAccount('cha_1');
      expect(detail.hasSendingStop).toBe(hasSendingStop);
      expect(detail.stopReason).toBe(stopReason);
    },
  );

  it('saves only the reply switches given, as the settings fields', async () => {
    patchMock.mockResolvedValue({ data: {} });
    await saveReplySettings('cha_1', { markSeen: true });
    expect(patchMock).toHaveBeenLastCalledWith(
      expect.stringContaining('/app/social/instagram/accounts/cha_1/settings'),
      { is_mark_seen_after_reply_enabled: true },
    );
    await saveReplySettings('cha_1', { handOver: false, quietHours: true });
    expect(patchMock).toHaveBeenLastCalledWith(
      expect.stringContaining('/app/social/instagram/accounts/cha_1/settings'),
      { is_hand_over_enabled: false, is_quiet_hours_enabled: true },
    );
  });

  it('ranks the chip: stopped, needs attention, paused, connected', () => {
    expect(accountChip(account(), 'error')).toBe('stopped');
    expect(accountChip(account({ connectionStatus: 'error' }), 'connected')).toBe(
      'needsAttention',
    );
    expect(
      accountChip(account({ isPaused: true, hasSendingStop: true }), 'connected'),
    ).toBe('paused');
    expect(accountChip(account({ hasSendingStop: true }), 'connected')).toBe(
      'needsAttention',
    );
    expect(accountChip(account(), 'connected')).toBe('connected');
  });

  it('flags attention and counts accounts', () => {
    expect(needsAttention([business()])).toBe(false);
    expect(needsAttention([business({ status: 'error' })])).toBe(true);
    expect(accountCount([business(), business({ accounts: [] })])).toBe(1);
  });

  it('knows the last account across every business (bug 13)', () => {
    expect(isLastAccount([])).toBe(true);
    expect(isLastAccount([business(), business({ accounts: [] })])).toBe(true);
    expect(isLastAccount([business(), business({ id: 'chc_2' })])).toBe(false);
    expect(
      isLastAccount([business({ accounts: [account(), account({ id: 'cha_2' })] })]),
    ).toBe(false);
  });
});

describe('handles', () => {
  it('writes one leading "@" and takes initials without it', () => {
    expect(atHandle('nora')).toBe('@nora');
    expect(atHandle('@nora')).toBe('@nora');
    expect(handleInitials('@e2e_1')).toBe('E2');
    expect(handleInitials('nora.atelier')).toBe('NO');
  });
});

describe('getAccountAutomationCounts', () => {
  it('reads the live total and the estimated row count from the page meta', async () => {
    getMock.mockResolvedValueOnce({
      data: [],
      meta: {
        totals: { live_count: 2, runs_started: 9 },
        pagination: { estimated_total: 5 },
      },
    });
    await expect(getAccountAutomationCounts('acc_1')).resolves.toEqual({
      live: 2,
      total: 5,
    });
    expect(getMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/automations?channel_account_id=acc_1&limit=100'),
    );
  });

  it('counts as live only the ones that answer now, as the top bar does (AU-L2)', async () => {
    getMock.mockResolvedValueOnce({
      data: [{ id: 'aut_1' }, { id: 'aut_2' }, { id: 'aut_3' }],
      meta: {
        totals: { live_count: 3, answering_count: 1 },
        pagination: { has_more: false },
      },
    });
    await expect(getAccountAutomationCounts('acc_1')).resolves.toEqual({
      live: 1,
      total: 3,
    });
  });

  it('counts the rows of the last page when the meta gives no estimate', async () => {
    getMock.mockResolvedValueOnce({
      data: [{ id: 'aut_1' }, { id: 'aut_2' }, { id: 'aut_3' }],
      meta: { totals: { live_count: 2 }, pagination: { per_page: 100, has_more: false } },
    });
    await expect(getAccountAutomationCounts('acc_1')).resolves.toEqual({
      live: 2,
      total: 3,
    });
  });

  it('leaves the total unknown when more pages remain', async () => {
    getMock.mockResolvedValueOnce({
      data: [{ id: 'aut_1' }],
      meta: { totals: { live_count: 1 }, pagination: { has_more: true } },
    });
    await expect(getAccountAutomationCounts('acc_1')).resolves.toEqual({
      live: 1,
      total: null,
    });
  });

  it('leaves the total unknown without pagination', async () => {
    getMock.mockResolvedValueOnce({ data: [], meta: { totals: { live_count: 0 } } });
    await expect(getAccountAutomationCounts('acc_1')).resolves.toEqual({
      live: 0,
      total: null,
    });
  });
});

describe('startReconnect (bug 8)', () => {
  const LOGIN_URL = 'https://www.facebook.com/dialog/oauth?state=st';
  const SETTINGS_PAGE =
    '/organization/acme/automations?q=a#settings/organization/connected-accounts/cha_1';
  const ANSWER = '?code=c&state=st';
  const assignMock = vi.fn();

  beforeEach(() => {
    postMock.mockReset();
    assignMock.mockReset();
    window.sessionStorage.clear();
    useOrganizationStore.setState({ organizationSlug: 'acme' });
    const page = new URL(SETTINGS_PAGE, 'https://app.example.test');
    vi.stubGlobal('location', {
      pathname: page.pathname,
      search: page.search,
      hash: page.hash,
      assign: assignMock,
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    window.sessionStorage.clear();
  });

  it('comes back to the grant stage, keeping the Settings page it left', async () => {
    postMock.mockResolvedValue({ data: { login_url: LOGIN_URL } });
    await startReconnect('chc_1');
    expect(assignMock).toHaveBeenCalledExactlyOnceWith(LOGIN_URL);
    expect(isOtherBrowserGrant(ANSWER)).toBe(false);
    const target = new URL(takeConnectReturn(ANSWER), 'https://app.example.test');
    expect(target.pathname).toBe('/organization/acme/connect');
    expect(Object.fromEntries(target.searchParams)).toEqual({
      stage: 'grant',
      reconnect: 'true',
      from: SETTINGS_PAGE,
      code: 'c',
      state: 'st',
    });
  });

  it('leaves nothing behind when the login address is refused', async () => {
    postMock.mockRejectedValue(new Error('refused'));
    await expect(startReconnect('chc_1')).rejects.toThrow('refused');
    expect(assignMock).not.toHaveBeenCalled();
    expect(isOtherBrowserGrant(ANSWER)).toBe(true);
  });
});
