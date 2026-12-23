import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { OrganizationPermission } from '@/core/rbac/policies.ts';
import i18n from '@/lib/i18n/i18n.ts';
import type { AuthUser } from '@/shared/auth/types.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { axeForDialog } from '@/tests/utils/axe-for-dialog.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { SETTINGS_KEYS, SETTINGS_NS } from './settings.constants.ts';
import { recordHistoryEntry } from './settings-return.ts';
import { SettingsModal } from './SettingsModal.tsx';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

vi.mock('posthog-js', () => ({ default: { capture: vi.fn() } }));

const { useMeContextMock, notificationsPanelThrows, notificationsPanelDirty } =
  vi.hoisted(() => {
    const listeners = new Set<() => void>();
    return {
      useMeContextMock: vi.fn(),
      notificationsPanelThrows: { value: false },
      // Stands in for a panel holding unsaved edits, through the real registration
      // hook; `set` re-renders it, as a save landing clears a real panel's draft.
      notificationsPanelDirty: {
        value: false,
        set(next: boolean) {
          this.value = next;
          for (const listener of listeners) listener();
        },
        subscribe(listener: () => void) {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
      },
    };
  });
vi.mock('./account/AccountNotificationsPanel.tsx', async (importOriginal) => {
  const actual = await importOriginal<{ AccountNotificationsPanel: () => ReactNode }>();
  const { useRegisterSettingsDirty } = await import('./settings-dirty.tsx');
  const { useSyncExternalStore } = await import('react');
  return {
    ...actual,
    AccountNotificationsPanel: () => {
      if (notificationsPanelThrows.value) throw new Error('Notifications panel crashed');
      const dirty = useSyncExternalStore(
        (listener) => notificationsPanelDirty.subscribe(listener),
        () => notificationsPanelDirty.value,
      );
      useRegisterSettingsDirty('notifications-test', dirty);
      return actual.AccountNotificationsPanel();
    },
  };
});
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: useMeContextMock,
  meContextQueryKey: ['auth', 'me-context'],
}));

const USER = { id: 'usr_1', email: 'u@e.com', role: 'user' } as AuthUser;
const ALL_PERMS: OrganizationPermission[] = [
  'organization:read',
  'membership:read',
  'role:read',
  'webhook:read',
  'subscription:read',
  'subscription:manage',
  'api-key:read',
];
const meCtx = (type: 'PERSONAL' | 'TEAM') => ({
  // `user` is required on MeContext whenever `data` is present, and the panels read it
  // unguarded (EmailVerificationBanner, the profile avatar). A fixture that omits it
  // stands in for a shape the API cannot return, and crashes the section under test.
  data: {
    activeOrganization: { type, name: 'Acme' },
    user: { avatarUrl: null },
    myRoles: [],
    myPermissions: [],
  },
  isPending: false,
  isLoading: false,
  isError: false,
});
/** Session context still in flight — the modal cannot know its own shape yet. */
const meCtxLoading = {
  data: undefined,
  isPending: true,
  isLoading: true,
  isError: false,
};

describe('SettingsModal', () => {
  beforeEach(() => {
    notificationsPanelDirty.value = false;
    useAuthStore.setState({ user: USER, isAuthenticated: true });
    useOrganizationStore.getState().clearOrganization();
    useMeContextMock.mockReturnValue({
      data: undefined,
      isPending: false,
      isLoading: false,
      isError: false,
    });
  });

  it.each([
    ['account/account', 'settings-section-account'],
    ['account/security', 'settings-section-security'],
    ['account/sessions', 'settings-account-sessions'],
    ['account/appearance', 'settings-section-appearance'],
    ['organization/general', 'settings-section-org-general'],
    ['organization/members', 'settings-section-org-members'],
    ['organization/roles', 'settings-section-org-roles'],
    ['organization/billing', 'settings-account-billing'],
    ['organization/api-keys', 'settings-organization-integrations'],
  ])(
    'loads the selected content inside the persistent shell: %s',
    async (section, id) => {
      useOrganizationStore.getState().setOrganization('org_team', 'acme');
      useOrganizationStore.getState().setPermissions(ALL_PERMS);
      useMeContextMock.mockReturnValue(meCtx('TEAM'));
      renderWithProviders(<SettingsModal />, {
        initialEntries: [`/#settings/${section}`],
      });
      // Each case is the first in this file to import its panel's lazy chunk, and a cold
      // import under the full suite's load outlasts findBy's 1s default — the same wait the
      // layout tests give their cold chunks.
      expect(await screen.findByTestId(id, {}, { timeout: 15_000 })).toBeInTheDocument();
      expect(screen.getByTestId('settings-search')).toBeEnabled();
      expect(screen.getByTestId('settings-close')).toBeEnabled();
    },
  );

  it('can change sections while context is pending without losing the shell', async () => {
    useMeContextMock.mockReturnValue(meCtxLoading);
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });
    fireEvent.click(await screen.findByTestId('settings-nav-account-security'));
    await waitFor(() =>
      expect(router.state.location.hash).toBe('settings/account/security'),
    );
    expect(screen.getByTestId('settings-content-loading')).toBeInTheDocument();
    expect(screen.getByTestId('settings-close')).toBeEnabled();

    // Two things at once, because `onceAsync` caches each panel's chunk for the
    // whole file: only the first test to switch sections ever reaches this
    // fallback. (1) There is ONE skeleton and no visible copy — the line that
    // used to sit here advanced through three strings while a single panel
    // loaded. (2) The announcement survives, `sr-only` and polite, and still
    // NAMES the section, so a slow panel says which one rather than a bare
    // "Loading" (carried over from #329).
    expect(
      screen.queryByTestId('settings-content-loading-label'),
    ).not.toBeInTheDocument();
    const region = screen.getByTestId('settings-content-loading');
    const live = region.querySelector('output[aria-live="polite"]');
    expect(live).not.toBeNull();
    expect(live).toHaveClass('sr-only');
    expect(live).toHaveTextContent(/Security/);
  });

  // The stand-in's head row IS the section's: the same eyebrow, title and sub line,
  // so the header does not grow a line (or change its title) when the panel's code
  // arrives.
  it.each([
    [
      'organization/general',
      SETTINGS_KEYS.panels.general.title,
      SETTINGS_KEYS.panels.general.description,
    ],
    [
      'account/sessions',
      SETTINGS_KEYS.panels.sessions.title,
      SETTINGS_KEYS.panels.sessions.description,
    ],
    [
      'account/security',
      SETTINGS_KEYS.security.heading,
      SETTINGS_KEYS.security.description,
    ],
  ])(
    'draws the section’s whole head row while it loads: %s',
    async (section, titleKey, descriptionKey) => {
      useMeContextMock.mockReturnValue(meCtxLoading);
      renderWithProviders(<SettingsModal />, {
        initialEntries: [`/#settings/${section}`],
      });
      const standIn = await screen.findByTestId('settings-content-loading');
      const header = within(standIn).getByTestId('settings-section-header');
      expect(
        within(header).getByRole('heading', { name: copy(titleKey) }),
      ).toBeInTheDocument();
      expect(
        within(header).getByText(
          copy(descriptionKey, {
            workspace: copy(SETTINGS_KEYS.frame.workspaceFallback),
          }),
        ),
      ).toBeInTheDocument();
    },
  );

  // Completeness moved into Profile's identity hero (L38): the head row the stand-in
  // shares with the panel carries no meta, so nothing appears and then vanishes.
  it('draws Profile’s head row, and no completeness meta, while it loads', async () => {
    useAuthStore.setState({
      user: { ...USER, name: 'Riya Shah', jobTitle: 'Dermatologist' },
    });
    useMeContextMock.mockReturnValue(meCtxLoading);
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });
    const standIn = await screen.findByTestId('settings-content-loading');
    expect(
      within(standIn).getByRole('heading', {
        name: copy(SETTINGS_KEYS.panels.profile.title),
      }),
    ).toBeInTheDocument();
    expect(
      within(standIn).getByText(copy(SETTINGS_KEYS.frame.eyebrowAccount)),
    ).toBeInTheDocument();
    expect(within(standIn).queryByText(/complete/)).not.toBeInTheDocument();
  });

  it('renders nothing without a settings hash', () => {
    renderWithProviders(<SettingsModal />);
    expect(screen.queryByTestId('settings-modal')).not.toBeInTheDocument();
  });

  it('is the wide bottom sheet — 88dvh from 900px, the full screen on a phone — titled Settings', async () => {
    // D22, D52, D53: one bottom sheet (1040 wide, 88dvh, grab bar); 768–899 a
    // full-height sheet; ≤767 the whole screen with no radius or grab bar.
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });

    const sheet = await screen.findByTestId('settings-modal');
    expect(sheet).toHaveAttribute('data-size', 'wide');
    expect(sheet).toHaveClass('max-w-[65rem]', 'min-[56.25rem]:h-[88dvh]');
    expect(sheet).toHaveClass('max-[56.25rem]:h-dvh', 'max-md:rounded-none!');
    expect(sheet.querySelector('[data-slot="pill"]')).not.toBeNull();
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBe(sheet);
    // Every section saves itself: the sheet has no footer of its own.
    expect(sheet.querySelector('[data-slot="bottom-sheet-footer"]')).toBeNull();
  });

  it('opens a deep link on its page, with the rail beside it from 900px', async () => {
    // Below 900px Settings shows the list OR a page (H:1165–1176); a deep link opens
    // its page, and the rail is hidden only below 900px.
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });

    const sheet = await screen.findByTestId('settings-modal');
    expect(sheet).toHaveAttribute('data-stview', 'page');
    expect(screen.getByTestId('settings-nav')).toHaveClass('max-[56.25rem]:hidden');
    expect(screen.getByTestId('settings-content')).not.toHaveClass(
      'max-[56.25rem]:hidden',
    );
    // The narrow page bar: back · title · close, hidden from 900px.
    expect(screen.getByTestId('settings-page-bar')).toHaveClass('min-[56.25rem]:hidden');
  });

  it('opens a bare #settings on the list first below 900px', async () => {
    renderWithProviders(<SettingsModal />, { initialEntries: ['/#settings'] });

    const sheet = await screen.findByTestId('settings-modal');
    expect(sheet).toHaveAttribute('data-stview', 'list');
    expect(screen.getByTestId('settings-nav')).not.toHaveClass('max-[56.25rem]:hidden');
    expect(screen.getByTestId('settings-content')).toHaveClass('max-[56.25rem]:hidden');
  });

  it('gives the page its inset on the spacing scale, and pins × on the logical end', async () => {
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });

    const content = await screen.findByTestId('settings-content');
    expect(content).toHaveClass(
      'min-[56.25rem]:px-6',
      'min-[56.25rem]:pt-5',
      'min-[56.25rem]:pb-6',
      'max-[56.25rem]:px-4',
    );
    // Scale steps only, so the theme's Density setting moves them — the one
    // arbitrary value is the phone's bottom pad, which adds the safe-area inset.
    expect(content.className).not.toMatch(/(^|\s|:)p[xyset]?-\[/);
    expect(content).toHaveClass(
      'max-[56.25rem]:pb-[calc(2.5rem+env(safe-area-inset-bottom,0rem))]',
    );

    // The × is pinned on the logical end, so it mirrors under RTL.
    const close = screen.getByTestId('settings-close');
    expect(close).toHaveAccessibleName(copy(SETTINGS_KEYS.frame.close));
    expect(close).toHaveClass('end-4.5');
    expect(close.className).not.toMatch(/\b(right|left)-/);
  });

  it('has no accessibility violations in its frame — header, ×, rail and switch', async () => {
    // The shell while the context loads: everything the drawer itself draws,
    // around the section skeleton (each panel's own suite axes its content).
    useMeContextMock.mockReturnValue(meCtxLoading);
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });
    await screen.findByTestId('settings-content-loading');
    expect(await axeForDialog(screen.getByTestId('settings-modal'))).toHaveNoViolations();
  });

  it('opens at the section addressed by the hash', async () => {
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });
    expect(await screen.findByTestId('settings-modal')).toBeInTheDocument();
    expect(await screen.findByTestId('settings-section-profile')).toBeInTheDocument();
  });

  it('opens with focus on the sheet, not on the search field', async () => {
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });
    const sheet = await screen.findByTestId('settings-modal');
    await screen.findByTestId('settings-section-profile');
    expect(screen.getByTestId('settings-search')).not.toHaveFocus();
    expect(sheet.contains(document.activeElement)).toBe(true);
  });

  it('a team org shows member + role management in the nav', async () => {
    useOrganizationStore.getState().setOrganization('org_team', 'team');
    useOrganizationStore.getState().setPermissions(ALL_PERMS);
    useMeContextMock.mockReturnValue(meCtx('TEAM'));
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/organization/general'],
    });
    expect(
      await screen.findByTestId('settings-nav-organization-members'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('settings-nav-organization-roles')).toBeInTheDocument();
    // Billing and API keys moved to the Workspace scope (D22).
    expect(screen.getByTestId('settings-nav-organization-billing')).toBeInTheDocument();
    expect(screen.getByTestId('settings-nav-organization-api-keys')).toBeInTheDocument();
    expect(screen.queryByTestId('settings-nav-account-billing')).not.toBeInTheDocument();
  });

  it('a personal org hides the team-management sections, keeping billing (D61)', async () => {
    useOrganizationStore.getState().setOrganization('org_personal', 'personal');
    useOrganizationStore.getState().setPermissions(ALL_PERMS);
    useMeContextMock.mockReturnValue(meCtx('PERSONAL'));
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/organization/billing'],
    });
    expect(
      await screen.findByTestId('settings-nav-organization-billing'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('settings-nav-organization-billing')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(
      screen.queryByTestId('settings-nav-organization-general'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('settings-nav-organization-members'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('settings-nav-organization-roles'),
    ).not.toBeInTheDocument();
  });

  it('redirects stale organization deep links to account profile with nav selected', async () => {
    useOrganizationStore.getState().setOrganization('org_personal', 'personal');
    useOrganizationStore.getState().setPermissions(ALL_PERMS);
    useOrganizationStore
      .getState()
      .setDeploymentContext(
        { personalOrganizations: true, teamOrganizations: false },
        'org_personal',
      );
    useMeContextMock.mockReturnValue(meCtx('PERSONAL'));
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/organization/members'],
    });
    const profileNav = await screen.findByTestId('settings-nav-account-profile');
    expect(profileNav).toHaveAttribute('aria-current', 'page');
    expect(await screen.findByTestId('settings-section-profile')).toBeInTheDocument();
    await waitFor(() => {
      expect(router.state.location.hash).toBe('settings/account/profile');
    });
  });

  it('rewrites malformed settings hashes to the canonical default deep link', async () => {
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account123/profile123123'],
    });
    expect(await screen.findByTestId('settings-section-profile')).toBeInTheDocument();
    await waitFor(() => {
      expect(router.state.location.hash).toBe('settings/account/profile');
    });
  });

  it('rewrites a bare settings hash to account profile', async () => {
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings'],
    });
    expect(await screen.findByTestId('settings-section-profile')).toBeInTheDocument();
    await waitFor(() => {
      expect(router.state.location.hash).toBe('settings/account/profile');
    });
  });

  it('preserves page query params when canonicalizing the settings hash', async () => {
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/?foo=bar#settings/account123/profile123'],
    });
    expect(await screen.findByTestId('settings-section-profile')).toBeInTheDocument();
    await waitFor(() => {
      expect(router.state.location.hash).toBe('settings/account/profile');
      expect(router.state.location.search).toEqual({ foo: 'bar' });
    });
  });

  // A panel that throws must not take the settings modal — or the page behind
  // it — with it. The boundary lives in ActivePanel, one per section.
  it('contains a crashing panel inside the settings modal', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    notificationsPanelThrows.value = true;
    try {
      renderWithProviders(<SettingsModal />, {
        initialEntries: ['/#settings/account/notifications'],
      });

      // The section is replaced by a retryable fallback… (The first case in this
      // file to import the notifications chunk: a cold import outlasts findBy's
      // 1s default, as the section cases above note.)
      expect(
        await screen.findByTestId(
          'settings-panel-error-notifications',
          {},
          { timeout: 15_000 },
        ),
      ).toBeInTheDocument();
      // …while the modal shell around it survives: nav, header, the lot.
      expect(screen.getByTestId('settings-modal')).toBeInTheDocument();
      expect(screen.getByTestId('settings-content')).toBeInTheDocument();
      expect(
        screen.queryByTestId('settings-section-notifications'),
      ).not.toBeInTheDocument();
    } finally {
      notificationsPanelThrows.value = false;
      consoleSpy.mockRestore();
    }
  });

  // ── SET-15: the rail does not guess its own shape ────────────────────────

  it('keeps account navigation usable while organization context loads', async () => {
    // Regression: WHICH organization sections exist depends on the org TYPE, and
    // an unknown type was read as "allow everything" — so the Organization group
    // painted in full and was then deleted in front of the user.
    useOrganizationStore.getState().setOrganization('org_x', 'acme');
    useOrganizationStore.getState().setPermissions(ALL_PERMS);
    useMeContextMock.mockReturnValue(meCtxLoading);
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });

    // The modal is open and sized — it just does not claim a shape yet.
    expect(await screen.findByTestId('settings-modal')).toBeInTheDocument();
    expect(screen.getByTestId('settings-nav-account-profile')).toBeInTheDocument();
    expect(screen.getByTestId('settings-search')).toBeEnabled();
    expect(screen.getByTestId('settings-close')).toBeEnabled();
    expect(screen.getByTestId('settings-content-loading')).toBeInTheDocument();
    expect(
      screen.queryByTestId('settings-nav-organization-members'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('settings-nav-organization-roles'),
    ).not.toBeInTheDocument();
  });

  it('never opens an organization deep link before the org type is known', async () => {
    // The members panel used to render on the optimistic answer and then swap
    // itself for a fallback section a beat later.
    useOrganizationStore.getState().setOrganization('org_x', 'acme');
    useOrganizationStore.getState().setPermissions(ALL_PERMS);
    useMeContextMock.mockReturnValue(meCtxLoading);
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/organization/members'],
    });

    expect(await screen.findByTestId('settings-nav-account-profile')).toBeInTheDocument();
    expect(screen.queryByTestId('settings-organization-members')).not.toBeInTheDocument();
    expect(screen.getByTestId('settings-content-loading')).toBeInTheDocument();
    // …and the hash is untouched, so the link still resolves once the context is in.
    expect(router.state.location.hash).toBe('settings/organization/members');
  });

  // ── The other half of "context ready": the permission set ─────────────────
  // Entering an organization clears the store's permissions a beat before the
  // real set lands (`ensurePermissionsFor` → `clearPermissions()`). For that beat
  // `permissions` is `[]` and `permissionsResolved` is false: "not known yet".

  it('never rewrites an organization deep link while permissions are unresolved', async () => {
    // Regression, measured in a browser: me/context already said TEAM, but the
    // store held 0 permissions for ~40 ms. The modal read that as an answer, hid
    // the Organization group, resolved the link to the fallback and REWROTE THE
    // URL to `account/profile` — 19 ms after the deep link, ~50 ms before the
    // permissions arrived. Permanently: the nav then showed the Organization
    // group, with the user parked on Profile.
    useOrganizationStore.getState().setOrganization('org_team', 'acme');
    useOrganizationStore.getState().clearPermissions();
    useMeContextMock.mockReturnValue(meCtx('TEAM'));
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/organization/general'],
    });

    expect(await screen.findByTestId('settings-content-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('settings-section-profile')).not.toBeInTheDocument();
    expect(router.state.location.hash).toBe('settings/organization/general');
  });

  it('opens that deep link once the permissions arrive', async () => {
    useOrganizationStore.getState().setOrganization('org_team', 'acme');
    useOrganizationStore.getState().clearPermissions();
    useMeContextMock.mockReturnValue(meCtx('TEAM'));
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/organization/general'],
    });
    expect(await screen.findByTestId('settings-content-loading')).toBeInTheDocument();

    act(() => useOrganizationStore.getState().setPermissions(ALL_PERMS));

    expect(await screen.findByTestId('settings-section-org-general')).toBeInTheDocument();
    expect(screen.getByTestId('settings-nav-organization-members')).toBeInTheDocument();
    expect(router.state.location.hash).toBe('settings/organization/general');
  });

  it('follows a role changed while it is open: sections come and go (Round 3 bug 35)', async () => {
    const viewer: OrganizationPermission[] = ['organization:read'];
    const managed = ['members', 'roles', 'api-keys'].map(
      (section) => `settings-nav-organization-${section}`,
    );
    useOrganizationStore.getState().setOrganization('org_team', 'acme');
    useOrganizationStore.getState().setPermissions(viewer);
    useMeContextMock.mockReturnValue(meCtx('TEAM'));
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/organization/general'],
    });
    await screen.findByTestId('settings-section-org-general');
    for (const id of managed) expect(screen.queryByTestId(id)).not.toBeInTheDocument();
    act(() => useOrganizationStore.getState().setPermissions(ALL_PERMS));
    for (const id of managed) expect(screen.getByTestId(id)).toBeInTheDocument();
    act(() => useOrganizationStore.getState().setPermissions(viewer));
    for (const id of managed) expect(screen.queryByTestId(id)).not.toBeInTheDocument();
  });

  it('still falls back when the ANSWER is no — a resolved set without the grant', async () => {
    // Waiting is not the same as allowing: once the set is resolved and the
    // section is genuinely out of reach, the link is canonicalized as before.
    useOrganizationStore.getState().setOrganization('org_team', 'acme');
    useOrganizationStore.getState().clearPermissions();
    useMeContextMock.mockReturnValue(meCtx('TEAM'));
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/organization/general'],
    });
    expect(await screen.findByTestId('settings-content-loading')).toBeInTheDocument();

    act(() => useOrganizationStore.getState().setPermissions([]));

    await waitFor(() =>
      expect(router.state.location.hash).toBe('settings/account/profile'),
    );
    expect(await screen.findByTestId('settings-section-profile')).toBeInTheDocument();
  });

  it('does not wait for permissions that can never arrive (me/context has no data)', async () => {
    // The set is derived FROM me/context. A fetch that settled without data will
    // never produce one, and a modal stuck on its skeleton is worse than one
    // gated on whatever the store holds.
    useOrganizationStore.getState().clearPermissions();
    useMeContextMock.mockReturnValue({
      data: undefined,
      isPending: false,
      isLoading: false,
      isError: true,
    });
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });

    expect(await screen.findByTestId('settings-section-profile')).toBeInTheDocument();
    expect(screen.queryByTestId('settings-content-loading')).not.toBeInTheDocument();
  });

  it('renders normally once the context resolves, with no organization group', async () => {
    useOrganizationStore.getState().setOrganization('org_personal', 'personal');
    useOrganizationStore.getState().setPermissions(ALL_PERMS);
    useMeContextMock.mockReturnValue(meCtx('PERSONAL'));
    renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });

    expect(await screen.findByTestId('settings-nav-account-profile')).toBeInTheDocument();
    expect(screen.queryByTestId('settings-nav-loading')).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('settings-nav-organization-members'),
    ).not.toBeInTheDocument();
  });

  it('asks before leaving unsaved changes, and switches section on Leave', async () => {
    notificationsPanelDirty.value = true;
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/notifications'],
    });
    await screen.findByTestId('settings-section-notifications');

    fireEvent.click(screen.getByTestId('settings-nav-account-security'));
    expect(await screen.findByTestId('settings-discard-dialog')).toBeInTheDocument();
    expect(router.state.location.hash).toBe('settings/account/notifications');

    fireEvent.click(screen.getByTestId('settings-discard-leave'));
    await waitFor(() =>
      expect(router.state.location.hash).toBe('settings/account/security'),
    );
  });

  it('drops the prompt and closes once a save in flight lands — Esc mid-save', async () => {
    notificationsPanelDirty.value = true;
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/notifications'],
    });
    await screen.findByTestId('settings-section-notifications');

    // Esc while the panel's save is still in flight: its draft is not clean yet.
    fireEvent.keyDown(screen.getByTestId('settings-modal'), { key: 'Escape' });
    expect(await screen.findByTestId('settings-discard-dialog')).toBeInTheDocument();

    // The save lands: nothing is left to discard, so the close it parked goes ahead.
    act(() => notificationsPanelDirty.set(false));
    await waitFor(() =>
      expect(screen.queryByTestId('settings-discard-dialog')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(router.state.location.hash).toBe(''));
  });

  it('goes back to the list from a page and opens another section from it', async () => {
    const user = userEvent.setup();
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });
    await user.click(await screen.findByTestId('settings-back'));
    expect(screen.getByTestId('settings-modal')).toHaveAttribute('data-stview', 'list');
    // The hash stays put: the list is a view, not a location.
    expect(router.state.location.hash).toBe('settings/account/profile');

    await user.click(screen.getByTestId('settings-nav-account-security'));
    await waitFor(() =>
      expect(router.state.location.hash).toBe('settings/account/security'),
    );
    expect(screen.getByTestId('settings-modal')).toHaveAttribute('data-stview', 'page');
  });

  it('closes from the list screen’s × and the page bar’s ×', async () => {
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });
    fireEvent.click(await screen.findByTestId('settings-page-close'));
    await waitFor(() => expect(router.state.location.hash).toBe(''));
  });

  it('closes by going back when an in-app opener put Settings over this page', async () => {
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/', '/#settings/account/profile'],
    });
    // What the Back record (started by the root's Settings warm-up) saw when the page was shown.
    recordHistoryEntry(router.history, {
      pathname: '/',
      search: '',
      hash: '',
      state: { __TSR_index: 0 },
    });
    const back = vi.spyOn(router.history, 'back');
    fireEvent.click(await screen.findByTestId('settings-close'));
    expect(back).toHaveBeenCalledTimes(1);
  });

  // Round 2 #5: a pasted link opened Settings over Automations after an Inbox
  // chat; × went Back to the chat.
  it('stays on its page when the entry before is another page (a pasted link)', async () => {
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/?chat=open', '/#settings/account/appearance'],
    });
    recordHistoryEntry(router.history, {
      pathname: '/',
      search: '?chat=open',
      hash: '',
      state: { __TSR_index: 0 },
    });
    const back = vi.spyOn(router.history, 'back');
    fireEvent.click(await screen.findByTestId('settings-close'));
    await waitFor(() => expect(router.state.location.hash).toBe(''));
    expect(router.state.location.searchStr).toBe('');
    expect(back).not.toHaveBeenCalled();
  });

  it('stays on its page when the entry before was never seen (a reload, a bookmark)', async () => {
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/', '/#settings/account/profile'],
    });
    const back = vi.spyOn(router.history, 'back');
    fireEvent.click(await screen.findByTestId('settings-close'));
    await waitFor(() => expect(router.state.location.hash).toBe(''));
    expect(back).not.toHaveBeenCalled();
  });

  // The review's case: the root's warm-up failed, so nothing started the Back record, and the
  // overlay's Retry loaded the modal — its own mount starts the record.
  it('starts the Back record itself, so the next in-app open closes by going back', async () => {
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });
    const back = vi.spyOn(router.history, 'back');
    // Opened from a link: nothing before it, so × clears the hash in place.
    fireEvent.click(await screen.findByTestId('settings-close'));
    await waitFor(() => expect(router.state.location.hash).toBe(''));
    expect(back).not.toHaveBeenCalled();

    // Opened again from the page: the entry before is this page without Settings.
    await act(() => router.navigate({ to: '/', hash: 'settings/account/profile' }));
    fireEvent.click(await screen.findByTestId('settings-close'));
    expect(back).toHaveBeenCalledTimes(1);
  });

  it('closes by clearing the hash in place when there is nothing to go back to', async () => {
    const { router } = renderWithProviders(<SettingsModal />, {
      initialEntries: ['/#settings/account/profile'],
    });
    const back = vi.spyOn(router.history, 'back');
    fireEvent.click(await screen.findByTestId('settings-close'));
    await waitFor(() => expect(router.state.location.hash).toBe(''));
    expect(back).not.toHaveBeenCalled();
  });
});
