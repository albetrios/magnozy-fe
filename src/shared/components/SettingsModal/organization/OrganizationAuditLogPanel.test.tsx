import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import type * as EntitlementsModule from '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const L = SETTINGS_KEYS.panels.auditLog;

const { useEntitlementsMock, useCursorListMock, navigateMock } = vi.hoisted(() => ({
  useEntitlementsMock: vi.fn(),
  useCursorListMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigateMock }));
vi.mock(
  '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/index.ts',
  async (importOriginal) => ({
    ...(await importOriginal<typeof EntitlementsModule>()),
    useSettingsEntitlements: useEntitlementsMock,
  }),
);
vi.mock('@/shared/hooks/useCursorList/index.ts', () => ({
  useCursorList: useCursorListMock,
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({ data: { user: { id: 'u_me' } } }),
}));
vi.mock('@/shared/hooks/useMembers/index.ts', () => ({
  useMembers: () => ({ rows: [{ userId: 'u_grace', name: 'Grace Hopper' }] }),
}));

import { OrganizationAuditLogPanel } from './OrganizationAuditLogPanel.tsx';

const STUDIO = {
  data: {
    features: { feature_switches: { audit_log: true } },
    plan: { id: 'pln_studio', name: 'Studio' },
  },
  isPending: false,
};
const FREE = {
  data: { features: null, plan: { id: 'pln_free', name: 'Free' } },
  isPending: false,
};

function logResult(overrides: Record<string, unknown> = {}) {
  return {
    rows: [],
    isPending: false,
    isError: false,
    isSuccess: true,
    isFetching: false,
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: vi.fn(),
    refetch: vi.fn(),
    ...overrides,
  };
}

function setCanBill(value: boolean) {
  useAuthStore.setState({
    user: { id: 'u_me', email: 'me@example.test', role: 'user' },
    isAuthenticated: true,
  });
  useOrganizationStore.setState({
    organizationId: 'org_1',
    organizationType: 'TEAM',
    permissions: value ? ['subscription:manage'] : [],
    permissionsResolved: true,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  useCursorListMock.mockReturnValue(logResult());
  setCanBill(false);
});

describe('OrganizationAuditLogPanel', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows a skeleton while the plan loads', () => {
    useEntitlementsMock.mockReturnValue({ data: undefined, isPending: true });
    render(<OrganizationAuditLogPanel />);
    expect(screen.getByTestId('audit-log-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('audit-log-recent')).not.toBeInTheDocument();
    expect(screen.queryByTestId('audit-log-upsell')).not.toBeInTheDocument();
  });

  it('lists recent changes on Studio with who made them', async () => {
    useEntitlementsMock.mockReturnValue(STUDIO);
    useCursorListMock.mockReturnValue(
      logResult({
        rows: [
          {
            id: 'a1',
            actorUserId: 'u_me',
            action: 'tenancy.membership.create',
            name: 'Linus',
            createdAt: '2026-12-01T10:00:00.000Z',
          },
          {
            id: 'a2',
            actorUserId: 'u_grace',
            action: 'tenancy.membership.create',
            name: null,
            createdAt: '2026-12-01T09:00:00.000Z',
          },
        ],
      }),
    );
    const { container } = render(<OrganizationAuditLogPanel />);
    const rows = screen.getAllByTestId('audit-log-row');
    expect(rows).toHaveLength(2);
    const [first, second] = rows;
    expect(first).toHaveTextContent(
      copy(L.named, { title: copy(L.actions.memberInvited), name: 'Linus' }),
    );
    expect(first).toHaveTextContent(copy(L.you));
    expect(second).toHaveTextContent(copy(L.actions.memberInvited));
    expect(second).toHaveTextContent('Grace Hopper');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the empty state on Studio with no changes yet', () => {
    useEntitlementsMock.mockReturnValue(STUDIO);
    render(<OrganizationAuditLogPanel />);
    expect(screen.getByTestId('audit-log-empty')).toHaveTextContent(copy(L.empty));
  });

  it('offers a retry when the log fails to load', async () => {
    useEntitlementsMock.mockReturnValue(STUDIO);
    const refetch = vi.fn();
    useCursorListMock.mockReturnValue(
      logResult({ isError: true, isSuccess: false, refetch }),
    );
    render(<OrganizationAuditLogPanel />);
    const error = screen.getByTestId('audit-log-error');
    expect(error).toHaveTextContent(copy(L.loadFailed));
    await userEvent.click(within(error).getByRole('button'));
    expect(refetch).toHaveBeenCalled();
  });

  it('loads the next page from the Load more button where the scroll cannot be watched', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    useEntitlementsMock.mockReturnValue(STUDIO);
    const fetchNextPage = vi.fn();
    useCursorListMock.mockReturnValue(
      logResult({
        hasNextPage: true,
        fetchNextPage,
        rows: [
          {
            id: 'a1',
            actorUserId: null,
            action: 'tenancy.membership.create',
            name: null,
            createdAt: '2026-12-01T10:00:00.000Z',
          },
        ],
      }),
    );
    render(<OrganizationAuditLogPanel />);
    expect(screen.getByTestId('audit-log-row')).toHaveTextContent(copy(L.someone));
    await userEvent.click(screen.getByTestId('audit-log-load-more'));
    expect(fetchNextPage).toHaveBeenCalledOnce();
  });

  it('upsells a biller off Studio and opens billing', async () => {
    useEntitlementsMock.mockReturnValue(FREE);
    setCanBill(true);
    render(<OrganizationAuditLogPanel />);
    expect(screen.getByTestId('audit-log-upsell')).toBeInTheDocument();
    expect(screen.getByTestId('audit-log-preview')).toBeInTheDocument();
    expect(screen.queryByTestId('audit-log-recent')).not.toBeInTheDocument();
    expect(useCursorListMock).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId('audit-log-compare'));
    expect(navigateMock).toHaveBeenCalledWith(
      expect.objectContaining({ hash: 'settings/organization/billing', replace: true }),
    );
  });

  it('tells a non-biller to ask an owner instead of comparing plans', () => {
    useEntitlementsMock.mockReturnValue(FREE);
    render(<OrganizationAuditLogPanel />);
    expect(screen.queryByTestId('audit-log-compare')).not.toBeInTheDocument();
    expect(screen.getByTestId('audit-log-upsell')).toHaveTextContent(copy(L.askOwner));
  });
});
