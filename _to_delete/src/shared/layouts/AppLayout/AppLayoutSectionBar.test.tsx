import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { organizationPermissionSchema } from '@/core/types/permissions.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';
import type { AuthUser } from '@/shared/auth/types.ts';
import { useAppNav } from '@/shared/hooks/useAppNav/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { SectionBarShell } from './AppLayoutSectionBar.tsx';

const { notifyMock } = vi.hoisted(() => ({
  notifyMock: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify: notifyMock }));
vi.mock('@/shared/components/OrganizationSwitcher/index.ts', () => ({
  OrganizationSwitcher: () => null,
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({ data: undefined }),
}));

const ORG = '/organization/$organizationSlug';

const DASHBOARD: PageManifest = {
  segment: 'dashboard',
  path: `${ORG}/dashboard`,
  title: 'Dashboard',
  testId: 'dashboard-page',
  permission: null,
  kind: 'leaf',
  children: [],
  nav: { id: 'dashboard', section: 'dashboard' },
};

function Shell() {
  const { entries } = useAppNav();
  return <SectionBarShell navItems={entries} organizationSlug="acme" />;
}

function renderShell(path = '/organization/acme/dashboard') {
  const root = createRootRoute({ component: () => <Outlet /> });
  const org = createRoute({ getParentRoute: () => root, path: ORG, component: Shell });
  const dashboard = createRoute({
    getParentRoute: () => org,
    path: 'dashboard',
    staticData: { manifest: DASHBOARD },
    component: () => <h1>dashboard</h1>,
  });
  const other = createRoute({
    getParentRoute: () => org,
    path: 'elsewhere',
    component: () => <h1>elsewhere</h1>,
  });
  const router = createRouter({
    routeTree: root.addChildren([org.addChildren([dashboard, other])]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

const header = () => screen.findByTestId('header');

beforeEach(() => {
  notifyMock.success.mockReset();
  notifyMock.info.mockReset();
  useAuthStore.setState({
    user: {
      id: 'usr_1',
      email: 'riya@acme.test',
      name: 'Riya Shah',
      role: 'user',
    } as AuthUser,
  });
  useOrganizationStore.getState().setOrganization('org_test', 'acme');
  useOrganizationStore
    .getState()
    .setPermissions([...organizationPermissionSchema.options]);
});

describe('SectionBarShell — header', () => {
  it('draws the mark, All sections and the Dashboard pin', async () => {
    renderShell();
    const tabs = await within(await header()).findAllByRole('link');
    expect(tabs.map((tab) => tab.dataset.testid)).toEqual(['nav-dashboard']);
    expect(
      within(await header()).getByRole('img', { name: /magnozy/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('all-sections-trigger')).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
  });

  it('fits a 320px phone: the controls never shrink, the section chip gives way (L-64)', async () => {
    renderShell();
    const bar = await header();
    const controls = bar.querySelector('[data-slot="header-controls"]');
    expect(controls).toHaveClass('flex-[1_0_auto]', 'md:min-w-0', 'md:flex-1');
    expect(controls).not.toHaveClass('min-w-0');
    expect(controls).toContainElement(within(bar).getByTestId('search-trigger'));
  });

  it('marks the current section', async () => {
    renderShell();
    const dashboard = await within(await header()).findByTestId('nav-dashboard');
    expect(dashboard).toHaveAttribute('aria-current', 'page');
  });
});

describe('SectionBarShell — All sections', () => {
  it('lists every viewable section', async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(await screen.findByTestId('all-sections-trigger'));
    const dialog = await screen.findByRole('dialog', { name: /all sections/i });
    expect(within(dialog).getAllByRole('link')).toHaveLength(1);
  });
});

describe('SectionBarShell — Account menu', () => {
  it('carries the platform rows and Log out', async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(await screen.findByTestId('user-menu-trigger'));
    const menu = await screen.findByRole('menu', { name: /account/i });
    expect(within(menu).getByText('riya@acme.test')).toBeInTheDocument();
    for (const id of [
      'account-menu-notifications',
      'user-menu-settings',
      'account-menu-security',
      'account-menu-billing',
      'account-menu-devices',
      'account-menu-shortcuts',
      'logout-button',
    ]) {
      expect(within(menu).getByTestId(id)).toBeInTheDocument();
    }
  });
});

describe('SectionBarShell — phone tab bar', () => {
  it('holds the Dashboard pin and "More"', async () => {
    renderShell();
    const bar = await screen.findByTestId('mobile-bottom-bar');
    await within(bar).findByTestId('nav-dashboard');
    expect(within(bar).getAllByRole('link')).toHaveLength(1);
    const more = within(bar).getByTestId('nav-more-sections');
    expect(more).toHaveAccessibleName('More · All sections');
  });
});

describe('SectionBarShell — keyboard (shell.md:46)', () => {
  it('toggles All sections on G', async () => {
    const user = userEvent.setup();
    renderShell();
    await screen.findByTestId('all-sections-trigger');
    await user.keyboard('g');
    expect(
      await screen.findByRole('dialog', { name: /all sections/i }),
    ).toBeInTheDocument();
    await user.keyboard('g');
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: /all sections/i })).toBeNull(),
    );
  });

  it('opens the 1st section on 1', async () => {
    const user = userEvent.setup();
    const router = renderShell('/organization/acme/elsewhere');
    await screen.findByTestId('all-sections-trigger');
    await user.keyboard('1');
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/organization/acme/dashboard'),
    );
  });

  it('is typing, not a shortcut, inside a text field', async () => {
    const user = userEvent.setup();
    const router = renderShell('/organization/acme/elsewhere');
    await screen.findByTestId('all-sections-trigger');
    const field = document.createElement('input');
    document.body.append(field);
    field.focus();
    await user.keyboard('g1');
    expect(screen.queryByRole('dialog', { name: /all sections/i })).toBeNull();
    expect(router.state.location.pathname).toBe('/organization/acme/elsewhere');
    field.remove();
  });

  it('stands down with Ctrl held and under a modal surface', async () => {
    const user = userEvent.setup();
    const router = renderShell('/organization/acme/elsewhere');
    await screen.findByTestId('all-sections-trigger');
    await user.keyboard('{Control>}1{/Control}');
    expect(router.state.location.pathname).toBe('/organization/acme/elsewhere');
    const modal = document.createElement('div');
    modal.setAttribute('aria-modal', 'true');
    document.body.append(modal);
    await user.keyboard('1');
    expect(router.state.location.pathname).toBe('/organization/acme/elsewhere');
    modal.remove();
  });
});

describe('SectionBarShell — accessibility', () => {
  // One region at a time: the header nav and the tab bar are both "Sections",
  // and below / above `md` CSS hides one of them, which jsdom does not apply.
  it('has no axe violations in the header', async () => {
    renderShell();
    await within(await header()).findByTestId('nav-dashboard');
    expect(await axe(await header())).toHaveNoViolations();
  });

  it('has no axe violations in the tab bar', async () => {
    renderShell();
    const bar = await screen.findByTestId('mobile-bottom-bar');
    await within(bar).findByTestId('nav-dashboard');
    expect(await axe(bar)).toHaveNoViolations();
  });
});
