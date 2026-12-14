import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import type { PageManifest } from '@/lib/routes/page-manifest.ts';
import type { AuthUser } from '@/shared/auth/types.ts';
import { Zap } from '@/shared/icons/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { navCandidates, type NavRoute, useAppNav } from './useAppNav.ts';

const ORG = '/organization/$organizationSlug';

function manifest(
  segment: string,
  nav: PageManifest['nav'],
  options: { module?: string; permission?: PageManifest['permission'] } = {},
): PageManifest {
  return {
    segment,
    path: `${ORG}/${segment}`,
    title: segment,
    testId: `${segment}-page`,
    permission: options.permission ?? null,
    ...(options.module ? { module: options.module } : {}),
    kind: 'leaf',
    children: [],
    nav,
  };
}

const automations = (options: Parameters<typeof manifest>[2] = {}): NavRoute => ({
  fullPath: `${ORG}/automations`,
  manifest: manifest(
    'automations',
    { id: 'automations', section: 'automations' },
    options,
  ),
});
const inbox = (): NavRoute => ({
  fullPath: `${ORG}/inbox`,
  manifest: manifest('inbox', { id: 'inbox', section: 'inbox' }),
});
const enabled = () => true;
const ids = (entries: { id: string }[]) => entries.map((entry) => entry.id);

describe('navCandidates', () => {
  it('lists the automations section with its icon and label', () => {
    const entries = navCandidates([automations()], enabled);
    expect(ids(entries)).toEqual(['automations']);
    expect(entries[0]).toMatchObject({
      to: `${ORG}/automations`,
      section: 'automations',
      icon: Zap,
      labelNs: 'app',
      labelKey: 'sections.automations.label',
    });
  });

  it('orders the entries by section order, not route order', () => {
    expect(ids(navCandidates([inbox(), automations()], enabled))).toEqual([
      'automations',
      'inbox',
    ]);
  });

  it('drops a page whose module the deployment switches off', () => {
    const routes = [automations({ module: 'automations' })];
    expect(navCandidates(routes, (key) => key !== 'automations')).toEqual([]);
  });

  it('lists only the pages under the organization shell', () => {
    const outside: NavRoute = { ...automations(), fullPath: '/automations' };
    expect(navCandidates([outside], enabled)).toEqual([]);
  });

  it('drops an unknown section and a route outside the nav', () => {
    const routes = [
      automations(),
      {
        fullPath: `${ORG}/wards`,
        manifest: manifest('wards', { id: 'wards', section: 'wards' }),
      },
      {
        fullPath: `${ORG}/dashboard`,
        manifest: manifest('dashboard', { id: 'dashboard', section: 'dashboard' }),
      },
      { fullPath: `${ORG}/inbox`, manifest: manifest('inbox', undefined) },
    ];
    expect(ids(navCandidates(routes, enabled))).toEqual(['automations']);
  });
});

function Probe() {
  const nav = useAppNav();
  return (
    <output data-testid="nav">
      {nav.isResolved ? ids(nav.entries).join(',') : 'pending'}
    </output>
  );
}

function renderNav(route: NavRoute) {
  const root = createRootRoute({ component: () => <Outlet /> });
  const org = createRoute({ getParentRoute: () => root, path: ORG, component: Probe });
  const child = createRoute({
    getParentRoute: () => org,
    path: route.manifest.segment,
    staticData: { manifest: route.manifest },
    component: () => null,
  });
  const router = createRouter({
    routeTree: root.addChildren([org.addChildren([child])]),
    history: createMemoryHistory({ initialEntries: ['/organization/acme/automations'] }),
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  useAuthStore.setState({
    user: { id: 'usr_1', email: 'o@e.com', role: 'user' } as AuthUser,
  });
  useOrganizationStore.getState().clearPermissions();
});

describe('useAppNav', () => {
  it('waits for the permission set', async () => {
    renderNav(automations());
    expect(await screen.findByTestId('nav')).toHaveTextContent('pending');
  });

  it('gives every member the automations section', async () => {
    useOrganizationStore.getState().setPermissions(['organization:read']);
    renderNav(automations());
    expect(await screen.findByText('automations')).toBeInTheDocument();
  });

  it('hides a page whose route permission the member lacks', async () => {
    useOrganizationStore.getState().setPermissions(['organization:delete']);
    renderNav(automations({ permission: 'organization:read' }));
    expect(await screen.findByTestId('nav')).toHaveTextContent(/^$/);
  });
});
