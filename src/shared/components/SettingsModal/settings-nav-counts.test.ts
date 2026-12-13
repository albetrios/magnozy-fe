import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/lib/i18n/i18n.ts';

import { SETTINGS_KEYS, SETTINGS_NS } from './settings.constants.ts';
import type { SettingsSection } from './settings-sections.ts';

const {
  useSessionsMock,
  useEmailKindsMock,
  useMembersMock,
  useApiKeysMock,
  useMediaQueryMock,
} = vi.hoisted(() => ({
  useSessionsMock: vi.fn(),
  useEmailKindsMock: vi.fn(),
  useMembersMock: vi.fn(),
  useApiKeysMock: vi.fn(),
  useMediaQueryMock: vi.fn(),
}));

vi.mock('@/shared/hooks/useSessions/index.ts', () => ({ useSessions: useSessionsMock }));
vi.mock('@/shared/hooks/useMembers/index.ts', () => ({ useMembers: useMembersMock }));
vi.mock('@/shared/hooks/useApiKeys/index.ts', () => ({ useApiKeys: useApiKeysMock }));
vi.mock('./account/notifications/useEmailNotifications.ts', () => ({
  useEmailKinds: useEmailKindsMock,
}));
vi.mock('@/shared/hooks/useMediaQuery/index.ts', () => ({
  MEDIA_QUERIES: { desktop: '(min-width: 48rem)' },
  useMediaQuery: useMediaQueryMock,
}));

import { useSettingsNavCounts } from './settings-nav-counts.ts';

const ALL = new Set<SettingsSection>([
  'sessions',
  'notifications',
  'members',
  'api-keys',
]);

function list(rows: unknown[], hasNextPage = false) {
  return { rows, firstPage: { rows }, hasNextPage };
}

beforeEach(() => {
  vi.resetAllMocks();
  useMediaQueryMock.mockReturnValue(false);
  useSessionsMock.mockReturnValue({ data: [{ id: 's1' }, { id: 's2' }, { id: 's3' }] });
  useEmailKindsMock.mockReturnValue({
    data: {
      automation_problem: { enabled: true, locked: false },
      billing_failed: { enabled: false, locked: false },
    },
  });
  useMembersMock.mockReturnValue(list([{}, {}, {}, {}]));
  useApiKeysMock.mockReturnValue(list([{}]));
});

describe('useSettingsNavCounts', () => {
  it('counts each list on a phone and reads only the sections shown', () => {
    const { result } = renderHook(() => useSettingsNavCounts(ALL));
    expect(result.current.sessions).toBe('3');
    expect(result.current.members).toBe('4');
    expect(result.current['api-keys']).toBe('1');
    expect(result.current.notifications).toBe(
      i18n.t(SETTINGS_KEYS.nav.values.notificationsOn, {
        ns: SETTINGS_NS,
        lng: 'en',
        count: 2,
      }),
    );
    expect(useSessionsMock).toHaveBeenCalledWith({ enabled: true });
    expect(useApiKeysMock).toHaveBeenCalledWith({}, { enabled: true });
  });

  it('reads nothing off a phone, where the values do not show', () => {
    useMediaQueryMock.mockReturnValue(true);
    renderHook(() => useSettingsNavCounts(ALL));
    expect(useSessionsMock).toHaveBeenCalledWith({ enabled: false });
    expect(useEmailKindsMock).toHaveBeenCalledWith({ enabled: false });
    expect(useApiKeysMock).toHaveBeenCalledWith({}, { enabled: false });
  });

  it('never reads a section the list hides, and leaves a list past one page blank', () => {
    useMembersMock.mockReturnValue(list([{}, {}], true));
    const { result } = renderHook(() =>
      useSettingsNavCounts(new Set<SettingsSection>(['sessions', 'members'])),
    );
    expect(useApiKeysMock).toHaveBeenCalledWith({}, { enabled: false });
    expect(result.current.members).toBe('');
  });

  it('leaves the values blank before the lists answer', () => {
    useSessionsMock.mockReturnValue({ data: undefined });
    useEmailKindsMock.mockReturnValue({ data: undefined });
    useMembersMock.mockReturnValue({
      rows: [],
      firstPage: undefined,
      hasNextPage: false,
    });
    const { result } = renderHook(() => useSettingsNavCounts(ALL));
    expect(result.current.sessions).toBe('');
    expect(result.current.notifications).toBe('');
    expect(result.current.members).toBe('');
  });
});
