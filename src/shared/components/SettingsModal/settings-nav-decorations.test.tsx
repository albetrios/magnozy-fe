import { render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/lib/i18n/i18n.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';

import type * as EntitlementsModule from './hooks/useSettingsEntitlements/index.ts';
import type { MetaBusiness } from './organization/connected-accounts/connected-accounts-api.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
  SETTINGS_SECTION_LABEL_KEYS,
} from './settings.constants.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const { useEntitlementsMock, useCachedBusinessesMock } = vi.hoisted(() => ({
  useEntitlementsMock: vi.fn(),
  useCachedBusinessesMock: vi.fn(),
}));

vi.mock('./hooks/useSettingsEntitlements/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof EntitlementsModule>()),
  useSettingsEntitlements: useEntitlementsMock,
}));
vi.mock('./organization/connected-accounts/useConnectedAccounts.ts', () => ({
  useCachedBusinesses: useCachedBusinessesMock,
}));

import { useSettingsNavDecorations } from './settings-nav-decorations.tsx';

function business(overrides: Partial<MetaBusiness> = {}): MetaBusiness {
  return {
    id: 'conn_1',
    businessId: 'biz_1',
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

  it('shows the plan badge on the audit log while the plan lacks it', () => {
    useEntitlementsMock.mockReturnValue({
      data: { features: null, plan: { id: 'pln', name: 'Free' } },
    });
    const { result } = renderHook(() => useSettingsNavDecorations());
    const audit = result.current['audit-log'];
    expect(result.current.billing?.value).toBe('Free');
    expect(audit?.ariaLabel).toBe(
      copy(SETTINGS_KEYS.nav.planFeatureAria, {
        label: copy(SETTINGS_SECTION_LABEL_KEYS['audit-log']),
        plan: copy(SETTINGS_KEYS.nav.planBadge),
      }),
    );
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
    expect(connected?.ariaLabel).toBe(
      copy(SETTINGS_KEYS.nav.attentionAria, {
        label: copy(SETTINGS_SECTION_LABEL_KEYS['connected-accounts']),
      }),
    );
    render(<>{connected?.tail}</>);
    expect(screen.getByTestId('settings-attention-dot')).toBeInTheDocument();
  });

  it('leaves the count blank before the list was ever read', () => {
    const { result } = renderHook(() => useSettingsNavDecorations());
    expect(result.current['connected-accounts']?.value).toBe('');
  });
});
