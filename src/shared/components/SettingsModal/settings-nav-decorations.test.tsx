import { render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/lib/i18n/i18n.ts';
import { Users } from '@/shared/icons/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';

import type * as EntitlementsModule from './hooks/useSettingsEntitlements/index.ts';
import type { MetaBusiness } from './organization/connected-accounts/connected-accounts-api.ts';
import { SETTINGS_KEYS, SETTINGS_NS } from './settings.constants.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const { useEntitlementsMock, useCachedBusinessesMock, useNavCountsMock } = vi.hoisted(
  () => ({
    useEntitlementsMock: vi.fn(),
    useCachedBusinessesMock: vi.fn(),
    useNavCountsMock: vi.fn(),
  }),
);

vi.mock('./hooks/useSettingsEntitlements/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof EntitlementsModule>()),
  useSettingsEntitlements: useEntitlementsMock,
}));
vi.mock('./organization/connected-accounts/useConnectedAccounts.ts', () => ({
  useCachedBusinesses: useCachedBusinessesMock,
}));
vi.mock('./settings-nav-counts.ts', () => ({ useSettingsNavCounts: useNavCountsMock }));

import { useSettingsNavDecorations } from './settings-nav-decorations.tsx';

function business(overrides: Partial<MetaBusiness> = {}): MetaBusiness {
  return {
    id: 'conn_1',
    businessId: 'biz_1',
    name: null,
    status: 'active',
    hasAdsAccess: false,
    connectedByUserId: null,
    connectedAt: '2026-01-01T00:00:00.000Z',
    lastCheckError: null,
    accounts: [
      {
        id: 'acc_1',
        name: 'studio',
        pictureUrl: null,
        connectionStatus: 'active',
        isPaused: false,
        hasSendingStop: false,
      },
      {
        id: 'acc_2',
        name: 'shop',
        pictureUrl: null,
        connectionStatus: 'active',
        isPaused: false,
        hasSendingStop: false,
      },
    ],
    ...overrides,
  };
}

beforeEach(() => {
  vi.resetAllMocks();
  useEntitlementsMock.mockReturnValue({ data: undefined });
  useCachedBusinessesMock.mockReturnValue(undefined);
  useNavCountsMock.mockReturnValue({
    sessions: '',
    notifications: '',
    members: '',
    'api-keys': '',
  });
  useAuthStore.setState({
    user: { id: 'u_1', email: 'ada@example.test', name: 'Ada Lovelace', role: 'user' },
  });
  useThemeStore.setState({ theme: 'dark' });
});

describe('useSettingsNavDecorations', () => {
  it('labels profile, appearance and roles from the stores', () => {
    const { result } = renderHook(() => useSettingsNavDecorations());
    expect(result.current.profile?.value).toBe('Ada Lovelace');
    expect(result.current.appearance?.value).toBe(copy(SETTINGS_KEYS.nav.values.dark));
    expect(result.current.roles?.value).toBe('4');
  });

  it("labels profile with the email's local part when the account has no name", () => {
    useAuthStore.setState({
      user: { id: 'u_1', email: 'ada@example.test', name: '', role: 'user' },
    });
    const { result } = renderHook(() => useSettingsNavDecorations());
    expect(result.current.profile?.value).toBe('ada');
  });

  it('labels sessions, email notifications, members and API keys with their counts', () => {
    useNavCountsMock.mockReturnValue({
      sessions: '3',
      notifications: '6 on',
      members: '4',
      'api-keys': '1',
    });
    const groups = [
      {
        scope: 'organization' as const,
        labelKey: 'g',
        items: [
          {
            scope: 'organization' as const,
            section: 'members' as const,
            labelKey: 'm',
            icon: Users,
            keywords: [],
          },
        ],
      },
    ];
    const { result } = renderHook(() => useSettingsNavDecorations(groups));
    expect(useNavCountsMock).toHaveBeenCalledWith(new Set(['members']));
    expect(result.current.sessions?.value).toBe('3');
    expect(result.current.notifications?.value).toBe('6 on');
    expect(result.current.members?.value).toBe('4');
    expect(result.current['api-keys']?.value).toBe('1');
  });

  it('shows the plan badge on the audit log while the plan lacks it', () => {
    useEntitlementsMock.mockReturnValue({
      data: { features: null, plan: { id: 'pln', name: 'Free' } },
    });
    const { result } = renderHook(() => useSettingsNavDecorations());
    const audit = result.current['audit-log'];
    expect(result.current.billing?.value).toBe('Free');
    expect(audit?.hint).toBe(copy(SETTINGS_KEYS.nav.planFeatureHint));
    render(<>{audit?.tail}</>);
    expect(screen.getByTestId('settings-plan-badge')).toBeInTheDocument();
  });

  it('drops the plan badge once the plan has the audit log', () => {
    useEntitlementsMock.mockReturnValue({
      data: {
        features: { feature_switches: { audit_log: true } },
        plan: { id: 'pln', name: 'Studio' },
      },
    });
    const { result } = renderHook(() => useSettingsNavDecorations());
    expect(result.current['audit-log']).toEqual({});
  });

  it('counts connected accounts from the cache, with no dot when all is well', () => {
    useCachedBusinessesMock.mockReturnValue([business()]);
    const { result } = renderHook(() => useSettingsNavDecorations());
    expect(result.current['connected-accounts']).toEqual({ value: '2' });
  });

  it('marks connected accounts that need attention', () => {
    useCachedBusinessesMock.mockReturnValue([business({ status: 'error' })]);
    const { result } = renderHook(() => useSettingsNavDecorations());
    const connected = result.current['connected-accounts'];
    expect(connected?.hint).toBe(copy(SETTINGS_KEYS.nav.attentionHint));
    render(<>{connected?.tail}</>);
    expect(screen.getByTestId('settings-attention-dot')).toBeInTheDocument();
  });

  it('leaves the count blank before the list was ever read', () => {
    const { result } = renderHook(() => useSettingsNavDecorations());
    expect(result.current['connected-accounts']?.value).toBe('');
  });
});
