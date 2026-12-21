import { type ErrorComponentProps, isRedirect, redirect } from '@tanstack/react-router';
import { act, render, screen } from '@testing-library/react';
import { type ComponentType, type ReactElement, Suspense } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requireOrgStatus, requireSuspendedOrgStatus } from '@/app/guards/org-gates.ts';
import { queryClient } from '@/core/http/queryClient.ts';
import { manifest as automationsManifest } from '@/pages/organization/$organizationSlug/automations/automations.manifest.ts';
import { manifest as forbiddenManifest } from '@/pages/organization/$organizationSlug/forbidden/forbidden.manifest.ts';
import { manifest as pausedManifest } from '@/pages/organization/$organizationSlug/paused/paused.manifest.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { RouteErrorBoundary } from '@/shared/components/RouteErrorBoundary/index.ts';
import { AppError, ForbiddenError } from '@/shared/errors/AppError.ts';
import { FRONTEND_ERROR_CODES } from '@/shared/errors/frontend-error-codes.ts';
import { navCandidates } from '@/shared/hooks/useAppNav/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  BOOT_PENDING_POLICY,
  createAppRouter,
  IN_APP_PENDING_POLICY,
  preloadBootRoutes,
  preloadSignedInShell,
  router,
} from './routeTree.tsx';

const gatewayExecutor = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const gatewayFromManifest = vi.hoisted(() =>
  vi.fn(
    (_manifest: { path: string }) =>
      gatewayExecutor as (context: unknown) => Promise<void>,
  ),
);
const requireAuth = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const awaitAuthBootstrap = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const shellLoads = vi.hoisted(() => ({
  auth: vi.fn(),
  public: vi.fn(),
  organization: vi.fn(),
  automations: vi.fn(),
  inbox: vi.fn(),
  onboarding: vi.fn(),
  login: vi.fn(),
}));
const listChannelAccounts = vi.hoisted(() => vi.fn().mockResolvedValue([]));
const notifyInfo = vi.hoisted(() => vi.fn());
vi.mock('@/shared/layouts/AuthLayout/index.ts', () => {
  shellLoads.auth();
  return { AuthLayout: () => null };
});
vi.mock('@/shared/layouts/PublicLayout/index.ts', () => {
  shellLoads.public();
  return { PublicLayout: () => null };
});
// The sign-in side a guest's boot warms: the auth layout (above) and the login island.
vi.mock('@/pages/login/login.route.tsx', () => {
  shellLoads.login();
  return { Component: () => null };
});
// The islands the signed-in shell renders inside its own component — the router's chunk
// preloader cannot see them, so its loader must.
vi.mock('@/pages/organization/$organizationSlug/organization-slug.route.tsx', () => {
  shellLoads.organization();
  return { Component: () => null };
});
vi.mock(
  '@/pages/organization/$organizationSlug/automations/automations.route.tsx',
  () => {
    shellLoads.automations();
    return { Component: () => null };
  },
);
// A returning visit warms the page its URL names — inbox here — and never onboarding.
vi.mock('@/pages/organization/$organizationSlug/inbox/inbox.route.tsx', () => {
  shellLoads.inbox();
  return { Component: () => null };
});
// The paused island, as the organization shell's error screen draws it (#77).
vi.mock('@/pages/organization/$organizationSlug/paused/paused.route.tsx', () => ({
  Component: ({ canBill }: { canBill?: boolean }) => (
    <div data-testid="paused-page-stub" data-can-bill={String(canBill)} />
  ),
}));
vi.mock('@/pages/onboarding/onboarding.route.tsx', () => {
  shellLoads.onboarding();
  return { Component: () => null };
});
// The shell's first read, prefetched by its loader (prefetchShellData).
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));
vi.mock('@/shared/notify/index.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  notify: { info: notifyInfo },
}));

vi.mock('@/core/security/gateway.ts', () => ({ gatewayFromManifest }));
vi.mock('@/core/security/gate-context.ts', () => ({
  toGateContext: vi.fn(() => ({ kind: 'gate-context-sentinel' })),
}));
vi.mock('@/shared/auth/service.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  awaitAuthBootstrap,
}));
vi.mock('@/core/rbac/guards.ts', () => ({
  requireAuth,
  redirectIfAuthenticated: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/app/guards/org-gates.ts', () => ({
  requireOrgStatus: vi.fn(),
  requireProvisionedWorkspace: vi.fn().mockResolvedValue(undefined),
  requireSuspendedOrgStatus: vi.fn(),
  requireTeamDeployment: vi.fn(),
  resolveActiveOrg: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/app/guards/route-guards.ts', () => ({
  requireOnboardingWorkspace: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/shared/tenancy/organization-resolver.ts', () => ({
  resolveRootRedirect: vi.fn().mockResolvedValue('/workspaces'),
}));

type BeforeLoad = (context: {
  location: { href: string };
  params: Record<string, string>;
  preload: boolean;
}) => Promise<void> | void;

function beforeLoadOf(routeId: string): BeforeLoad {
  const route = (
    router.routesById as Record<string, { options: { beforeLoad?: unknown } }>
  )[routeId];
  expect(route, `route ${routeId} must be registered`).toBeDefined();
  expect(
    route?.options.beforeLoad,
    `route ${routeId} must have beforeLoad`,
  ).toBeDefined();
  return route?.options.beforeLoad as BeforeLoad;
}

const gateArgs = (preload: boolean) => ({
  location: { href: '/organization/acme/paused' },
  params: { organizationSlug: 'acme' },
  preload,
});

/**
 * Guards the router's performance/correctness contract:
 * - intent preloading is what makes lazy island chunks fetch on hover;
 * - zero preload staleness is what forces the side-effectful guard chain
 *   (org context sync, permission refetch) to re-run on real navigation
 *   instead of being satisfied by a hover preload.
 */
describe('router configuration', () => {
  // An island rendered inside a route's own component is invisible to the router's
  // chunk preloader. Unwarmed, `lazyRouteComponent` suspends through `use()` on its
  // first render, and React warns that it "did not call use() when it finished" —
  // every cold entry into an organization did. So the route's loader warms it.
  it.each([
    ['auth-shell', ['auth']],
    ['public-shell', ['public']],
    ['/organization/$organizationSlug', ['organization']],
  ] as const)('preloads nested %s content through its route loader', async (id, keys) => {
    const route = Object.values(router.routesById).find((item) => item.id.endsWith(id));
    const loader = route?.options.loader as (() => Promise<void> | undefined) | undefined;
    expect(loader).toBeTypeOf('function');
    for (const key of keys) expect(shellLoads[key]).not.toHaveBeenCalled();
    await loader?.();
    for (const key of keys) expect(shellLoads[key]).toHaveBeenCalledOnce();
    // TanStack removes the preload method after the component is cached.
    await loader?.();
    for (const key of keys) expect(shellLoads[key]).toHaveBeenCalledOnce();
  });

  describe('the shell loader prefetches the workspace’s accounts', () => {
    const shellLoader = () =>
      router.routesById['/organization/$organizationSlug'].options
        .loader as () => unknown;

    afterEach(() => {
      queryClient.clear();
      listChannelAccounts.mockClear();
      useOrganizationStore.setState({ organizationId: null });
    });

    it('reads them once for the active organization; the mounted hook reuses the entry', async () => {
      useOrganizationStore.setState({ organizationId: 'org_prefetch' });

      await shellLoader()();
      await vi.waitFor(() => expect(listChannelAccounts).toHaveBeenCalledOnce());
      expect(
        queryClient.getQueryData(channelAccountQueryKeys.list('org_prefetch')),
      ).toEqual([]);

      await shellLoader()();
      expect(listChannelAccounts).toHaveBeenCalledOnce();
    });

    it('reads nothing before an organization is active', async () => {
      await shellLoader()();

      expect(listChannelAccounts).not.toHaveBeenCalled();
    });
  });

  it('hands the root its lazy 404 page itself, so the router warms it before a notFound() renders', () => {
    // A guard's notFound() (an unknown or inaccessible organization slug) renders the root's
    // notFoundComponent. The router loads that chunk through its `preload` first; an inline
    // `() => <NotFoundPage />` has none, so the page suspended cold through `use()`.
    const notFoundComponent = router.routesById.__root__.options.notFoundComponent as
      { preload?: unknown } | undefined;
    expect(notFoundComponent?.preload).toBeTypeOf('function');
  });

  it('preloads route chunks on intent', () => {
    expect(router.options.defaultPreload).toBe('intent');
  });

  it('treats preloaded matches as immediately stale (guards re-run on navigation)', () => {
    expect(router.options.defaultPreloadStaleTime).toBe(0);
  });

  it('has a pending component for suspended lazy islands', () => {
    expect(router.options.defaultPendingComponent).toBeDefined();
  });

  describe('pending policy — boot, then in-app (X-6)', () => {
    type RouteOptions = {
      id: string;
      options: { pendingMs?: number; pendingMinMs?: number; loader?: unknown };
    };
    const allRoutes = Object.values(router.routesById) as unknown as RouteOptions[];

    /** The event the router emits for the navigation that actually commits. */
    function resolveFirstNavigation(target: ReturnType<typeof createAppRouter>) {
      target.emit({ type: 'onResolved' } as Parameters<typeof target.emit>[0]);
    }

    it('boots showing the pending component at once — there is no screen to keep', () => {
      // The pending component is FullPageSpinner, which renders nothing on boot
      // but HOLDS the HTML splash. Deferring it 3s let the splash fade to a blank
      // page while a guard awaited the network.
      const fresh = createAppRouter();
      expect(fresh.options.defaultPendingMs).toBe(0);
      expect(fresh.options.defaultPendingComponent).toBeDefined();
    });

    it('does not hold the boot for the router’s built-in 500ms pending minimum', () => {
      // Regression: `defaultPendingMinMs` is 500 unless overridden, counted from
      // the moment the fallback renders. On boot the "spinner" is the splash the
      // user is already looking at, so there is nothing to flash — it just parked
      // every cold load for half a second (refresh answered at ~130ms, the login
      // screen's chunks not even requested until ~650ms).
      const fresh = createAppRouter();
      expect(fresh.options.defaultPendingMinMs).toBe(0);
      expect(BOOT_PENDING_POLICY).toEqual({
        defaultPendingMs: 0,
        defaultPendingMinMs: 0,
      });
    });

    it('settles into the in-app policy once the first navigation resolves', () => {
      // Now there IS a current screen: keep it for up to 3s while guards run, and
      // if the spinner does have to show, keep it long enough not to flash.
      const fresh = createAppRouter();

      resolveFirstNavigation(fresh);

      expect(fresh.options.defaultPendingMs).toBe(3000);
      expect(fresh.options.defaultPendingMinMs).toBe(500);
      expect(IN_APP_PENDING_POLICY).toEqual({
        defaultPendingMs: 3000,
        defaultPendingMinMs: 500,
      });
    });

    it('keeps every other router option across that switch', () => {
      const fresh = createAppRouter();
      const before = { ...fresh.options };

      resolveFirstNavigation(fresh);

      expect(fresh.options.routeTree).toBe(before.routeTree);
      expect(fresh.options.defaultPreload).toBe('intent');
      expect(fresh.options.defaultPreloadStaleTime).toBe(0);
      expect(fresh.options.defaultPendingComponent).toBe(before.defaultPendingComponent);
    });

    it('switches once — later navigations do not touch the options again', () => {
      const fresh = createAppRouter();
      const update = vi.spyOn(fresh, 'update');

      resolveFirstNavigation(fresh);
      resolveFirstNavigation(fresh);
      resolveFirstNavigation(fresh);

      expect(update).toHaveBeenCalledOnce();
    });

    it('no route opts out: the policy is the router’s, so every cold URL is covered', () => {
      // It used to be opted into by four routes (`/`, the auth shell,
      // `/onboarding`, `/organization`) — but a cold visit lands just as often on
      // a bookmarked room or an emailed invite, which got the blank page.
      const overriding = allRoutes.filter(
        (route) =>
          route.options.pendingMs !== undefined ||
          route.options.pendingMinMs !== undefined,
      );
      expect(overriding.map((route) => route.id)).toEqual([]);
    });
  });

  describe('chunk warm-up', () => {
    beforeEach(() => {
      shellLoads.login.mockClear();
    });

    // Lazy islands load once per module instance, so these two run before the
    // first-sign-in warm-up below fetches onboarding and the automations list.
    it('warms the page a returning visitor’s URL names — not onboarding, not automations', async () => {
      preloadBootRoutes({
        likelySignedIn: true,
        pathname: '/organization/acme/inbox',
      });

      await vi.waitFor(() => expect(shellLoads.inbox).toHaveBeenCalledOnce(), {
        timeout: 10_000,
      });
      expect(shellLoads.automations).not.toHaveBeenCalled();
      expect(shellLoads.onboarding).not.toHaveBeenCalled();
      expect(shellLoads.login).not.toHaveBeenCalled();
    });

    it('warms the organization home for a returning visit to `/`, without onboarding first', async () => {
      preloadBootRoutes({ likelySignedIn: true, pathname: '/' });

      await vi.waitFor(() => expect(shellLoads.automations).toHaveBeenCalledOnce(), {
        timeout: 10_000,
      });
      expect(shellLoads.onboarding).not.toHaveBeenCalled();
    });

    // The login island is fetched once per module instance (`lazyRouteComponent`
    // drops its preload once the chunk is cached), so the two "never the sign-in
    // side" checks run before the guest warm-up fetches it.
    it('warms the app side for a likely signed-in user, not the sign-in side', async () => {
      preloadBootRoutes({ likelySignedIn: true });
      // Give a wrongly-started sign-in warm-up the same tick to show itself.
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(shellLoads.login).not.toHaveBeenCalled();
    });

    // Called on INTENT (an email submitted, an OAuth redirect started), not only
    // at boot — so it has to settle cleanly on its own rather than only as a
    // fire-and-forget branch of `preloadBootRoutes`.
    it('resolves when the signed-in shell is warmed directly', async () => {
      await expect(preloadSignedInShell()).resolves.toBeUndefined();
      // A FIRST sign-in lands on onboarding, so this warm-up still fetches it first. (The
      // shell and the automations list it warms next were already loaded by the returning
      // visit above, and a lazy island is fetched once per module instance.)
      expect(shellLoads.onboarding).toHaveBeenCalledOnce();

      // Same side as the signed-in boot hint: never the sign-in island.
      expect(shellLoads.login).not.toHaveBeenCalled();
    });

    it('warms the signed-in side, never the sign-in side, for the OAuth hand-off', async () => {
      // main.tsx has already started the code exchange: the visit lands in the app.
      preloadBootRoutes({ likelySignedIn: false, signingIn: true });
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(shellLoads.login).not.toHaveBeenCalled();
    });

    it('warms the sign-in side for a likely guest, in parallel with the auth bootstrap', async () => {
      preloadBootRoutes({ likelySignedIn: false });

      await vi.waitFor(() => expect(shellLoads.login).toHaveBeenCalledOnce());
    });
  });

  it('draws every route whose manifest asks for the nav (useAppNav reads staticData)', () => {
    const navRoutes = Object.values(router.routesById).flatMap((route) => {
      const manifest = route.options.staticData?.manifest;
      return manifest?.nav ? [{ fullPath: route.fullPath, manifest }] : [];
    });
    expect(navRoutes.map((route) => route.fullPath)).toContain(
      '/organization/$organizationSlug/automations',
    );
    for (const route of navRoutes) {
      expect(navCandidates([route], () => true)).toHaveLength(1);
    }
  });

  // Redirect-only routes (the renamed URLs, D10/D69, and an automation's own URL) draw
  // nothing: their `beforeLoad` always throws a redirect, so the root boundary covers them.
  const REDIRECT_ONLY_ROUTES = [
    '/mfa',
    '/accept-invite/$invitationId',
    '/organization',
    '/unauthorized',
    '/organization/$organizationSlug/suspended',
    '/organization/$organizationSlug/dashboard',
    '/organization/$organizationSlug/automations/$automationId/',
  ];

  it('wires an error component on every routed island (root handles the rest)', () => {
    const routes = Object.values(router.routesById).filter(
      (route) =>
        route.id !== '__root__' &&
        route.id !== '/' &&
        !REDIRECT_ONLY_ROUTES.includes(route.id),
    );
    expect(routes.length).toBeGreaterThan(0);
    for (const route of routes) {
      expect(route.options.errorComponent, `route ${route.id}`).toBeDefined();
    }
  });

  it('keeps redirect-only routes to a redirect and no UI', () => {
    const byId = router.routesById as Record<
      string,
      {
        options: {
          component?: () => unknown;
          beforeLoad?: (ctx: unknown) => unknown;
        };
      }
    >;
    useOrganizationStore.setState({ organizationSlug: null });
    for (const id of REDIRECT_ONLY_ROUTES) {
      const route = byId[id];
      expect(route, `route ${id}`).toBeDefined();
      const component = route?.options.component;
      if (component) expect(component(), `route ${id}`).toBeNull();
      let thrown: unknown;
      try {
        route?.options.beforeLoad?.({
          params: {
            organizationSlug: 'acme',
            invitationId: 'inv_1',
            automationId: 'a_1',
          },
          location: { search: {}, pathname: id, href: id },
          preload: false,
        });
      } catch (error) {
        thrown = error;
      }
      expect(isRedirect(thrown), `route ${id} redirects`).toBe(true);
    }
  });
});

describe('guard wiring in beforeLoad', () => {
  beforeEach(() => {
    gatewayExecutor.mockClear();
    gatewayFromManifest.mockClear();
    requireAuth.mockClear();
    vi.mocked(requireOrgStatus).mockClear();
    vi.mocked(requireSuspendedOrgStatus).mockClear();
  });

  it('paused leaf runs the standard gateway on navigation', async () => {
    await beforeLoadOf('/organization/$organizationSlug/paused')(gateArgs(false));
    expect(gatewayFromManifest).toHaveBeenCalledWith(pausedManifest);
    expect(gatewayExecutor).toHaveBeenCalledWith({ kind: 'gate-context-sentinel' });
  });

  it('paused leaf runs the INVERSE status guard, never requireOrgStatus', async () => {
    // The leaf is exempt from `requireOrgStatus` so a suspended organization can
    // render without looping — but exempt is not unguarded: the inverse guard
    // sends an organization that is NOT suspended back to its home.
    await beforeLoadOf('/organization/$organizationSlug/paused')(gateArgs(false));
    expect(requireSuspendedOrgStatus).toHaveBeenCalledTimes(1);
    expect(requireOrgStatus).not.toHaveBeenCalled();
  });

  it('automations runs requireOrgStatus, then its own gateway — never the inverse', async () => {
    await beforeLoadOf('/organization/$organizationSlug/automations')(gateArgs(false));
    expect(gatewayFromManifest).toHaveBeenCalledWith(automationsManifest);
    expect(requireOrgStatus).toHaveBeenCalledTimes(1);
    expect(vi.mocked(requireOrgStatus).mock.invocationCallOrder[0]).toBeLessThan(
      gatewayFromManifest.mock.invocationCallOrder[0] ?? 0,
    );
    expect(requireSuspendedOrgStatus).not.toHaveBeenCalled();
  });

  it('paused leaf short-circuits on preload (no gateway side effects)', async () => {
    await beforeLoadOf('/organization/$organizationSlug/paused')(gateArgs(true));
    expect(gatewayFromManifest).not.toHaveBeenCalled();
    expect(requireSuspendedOrgStatus).not.toHaveBeenCalled();
  });

  it('forbidden runs the gateway only — no status guard, so a denial is always explainable', async () => {
    await beforeLoadOf('/organization/$organizationSlug/forbidden')(gateArgs(false));
    expect(gatewayFromManifest).toHaveBeenCalledWith(forbiddenManifest);
    expect(requireOrgStatus).not.toHaveBeenCalled();
    expect(requireSuspendedOrgStatus).not.toHaveBeenCalled();
  });

  it('picker and org shell bail out before requireAuth on preload', async () => {
    await beforeLoadOf('/workspaces')(gateArgs(true));
    await beforeLoadOf('/organization/$organizationSlug')(gateArgs(true));
    expect(requireAuth).not.toHaveBeenCalled();
  });

  it('picker and org shell run requireAuth on real navigation', async () => {
    await beforeLoadOf('/workspaces')(gateArgs(false));
    await beforeLoadOf('/organization/$organizationSlug')(gateArgs(false));
    expect(requireAuth).toHaveBeenCalledTimes(2);
  });

  // The invitation page is public (workspace-invitation.md): a guest sees the
  // card's "Sign in to continue" state, so the route never bounces to /login.
  // It waits for the boot so the preview carries the bearer when there is one.
  it('invite waits for the session to settle and lets a guest in', async () => {
    awaitAuthBootstrap.mockClear();
    const thrown = await thrownBy(() =>
      beforeLoadOf('/invite/$invitationId')({
        location: {
          href: '/invite/inv_abc?token=tok_123',
          pathname: '/invite/inv_abc',
          search: { token: 'tok_123' },
        },
        params: { invitationId: 'inv_abc' },
        preload: false,
      }),
    );
    expect(thrown).toBeUndefined();
    expect(awaitAuthBootstrap).toHaveBeenCalledTimes(1);
    expect(requireAuth).not.toHaveBeenCalledWith('/invite/inv_abc');
  });
});

// #77: a paused team's Owner keeps only `organization:read`/`update`, so a leaf that asked
// for its permission first answered them with the no-access page instead of the paused one.
describe('a paused team reaches its paused page before any permission is asked (#77)', () => {
  const SHELL = '/organization/$organizationSlug';
  // The two status pages: `paused/` runs its own mirror guard after the gateway, and
  // `forbidden/` is where a refused gateway lands — neither may bounce a paused team.
  const STATUS_PAGES = new Set([`${SHELL}/paused`, `${SHELL}/forbidden`]);

  interface RouteNode {
    id: string;
    parentRoute?: RouteNode;
    options: { beforeLoad?: unknown };
  }
  const routes = router.routesById as unknown as Record<string, RouteNode>;

  /** When one route's own `beforeLoad` first ran the status guard and the gateway, if at all. */
  async function guardsRunBy(id: string): Promise<{ status?: number; gateway?: number }> {
    vi.mocked(requireOrgStatus).mockReset();
    gatewayFromManifest.mockClear();
    if (routes[id]?.options.beforeLoad) {
      await thrownBy(() => beforeLoadOf(id)(gateArgs(false)));
    }
    return {
      status: vi.mocked(requireOrgStatus).mock.invocationCallOrder[0],
      gateway: gatewayFromManifest.mock.invocationCallOrder[0],
    };
  }

  /**
   * Every organization route that asks a gateway, other than the two status pages — found by
   * running each one, so a route added later is in the list without anyone adding it here.
   */
  async function gatedOrganizationRoutes(): Promise<string[]> {
    const gated: string[] = [];
    for (const id of Object.keys(routes)) {
      if (!id.startsWith(`${SHELL}/`) || STATUS_PAGES.has(id)) continue;
      if ((await guardsRunBy(id)).gateway !== undefined) gated.push(id);
    }
    return gated;
  }

  /** Whether the status guard runs before the route's gateway — on the route or an ancestor. */
  async function statusRunsFirst(id: string): Promise<boolean> {
    const own = await guardsRunBy(id);
    if (own.status !== undefined && own.status < (own.gateway ?? 0)) return true;
    // A parent's `beforeLoad` finishes before its child's starts.
    for (let parent = routes[id]?.parentRoute; parent && parent.id !== SHELL;) {
      if ((await guardsRunBy(parent.id)).status !== undefined) return true;
      parent = parent.parentRoute;
    }
    return false;
  }

  afterEach(() => {
    vi.mocked(requireOrgStatus).mockReset();
    gatewayFromManifest.mockClear();
  });

  it('runs requireOrgStatus before the gateway of every organization route that asks one', async () => {
    const gated = await gatedOrganizationRoutes();
    // The ten that guard themselves and the three automation pages under `automations`.
    expect(gated).toHaveLength(13);
    const unguarded: string[] = [];
    for (const id of gated) {
      if (!(await statusRunsFirst(id))) unguarded.push(id);
    }
    expect(unguarded).toEqual([]);
  });

  it('sends a paused team on to its paused page without asking the gateway', async () => {
    const paused = redirect({
      to: '/organization/$organizationSlug/paused',
      params: { organizationSlug: 'acme' },
    });
    for (const id of await gatedOrganizationRoutes()) {
      if ((await guardsRunBy(id)).status === undefined) continue;
      gatewayFromManifest.mockClear();
      vi.mocked(requireOrgStatus).mockImplementation(() => {
        throw paused;
      });
      expect(await thrownBy(() => beforeLoadOf(id)(gateArgs(false))), `route ${id}`).toBe(
        paused,
      );
      expect(gatewayFromManifest, `route ${id}`).not.toHaveBeenCalled();
    }
  });
});

// #77: magnozy-be refuses a member's switch into a paused team; the guard turns that refusal
// into ORGANIZATION_PAUSED, and the shell draws the paused page for it — not the 404.
describe("the organization shell's error screen", () => {
  const ShellError = router.routesById['/organization/$organizationSlug'].options
    .errorComponent as ComponentType<ErrorComponentProps>;

  it('draws the paused page, without "Open billing", for a refused switch into a paused team', async () => {
    // The paused island is lazy: the render suspends until its chunk is in.
    await act(async () => {
      render(
        <Suspense fallback={null}>
          <ShellError
            error={
              new AppError(
                'Workspace paused',
                403,
                FRONTEND_ERROR_CODES.ORGANIZATION_PAUSED,
              )
            }
            reset={vi.fn()}
          />
        </Suspense>,
      );
    });
    expect(await screen.findByTestId('paused-page-stub')).toHaveAttribute(
      'data-can-bill',
      'false',
    );
  });

  it('hands every other error to the route error screen, as before', () => {
    const reset = vi.fn();
    for (const error of [new Error('boom'), new ForbiddenError()]) {
      const element = (ShellError as (props: ErrorComponentProps) => ReactElement)({
        error,
        reset,
      });
      expect(element.type).toBe(RouteErrorBoundary);
      expect(element.props).toMatchObject({ error, reset });
    }
  });
});

/** What a `beforeLoad` threw — a redirect or a not-found — or `undefined` when it returned. */
async function thrownBy(run: () => Promise<void> | void): Promise<unknown> {
  try {
    await run();
    return undefined;
  } catch (error: unknown) {
    return error;
  }
}

describe('every organization lands on its automations', () => {
  const HOME = '/organization/$organizationSlug/';
  const UNKNOWN = '/organization/$organizationSlug/$';
  const args = {
    location: { href: '/organization/acme' },
    params: { organizationSlug: 'acme' },
    preload: false,
  };
  const automations = {
    to: '/organization/$organizationSlug/automations',
    params: { organizationSlug: 'acme' },
  };

  beforeEach(() => {
    notifyInfo.mockClear();
    vi.mocked(requireOrgStatus).mockReset();
  });

  it('sends the bare organization URL on to automations', async () => {
    const thrown = await thrownBy(() => beforeLoadOf(HOME)(args));
    expect(isRedirect(thrown)).toBe(true);
    expect(thrown).toMatchObject({ options: automations });
    expect(requireOrgStatus).toHaveBeenCalledOnce();
  });

  it('gives a paused organization its blocked state, never automations', async () => {
    const suspended = redirect({
      to: '/organization/$organizationSlug/paused',
      params: { organizationSlug: 'acme' },
    });
    vi.mocked(requireOrgStatus).mockImplementation(() => {
      throw suspended;
    });
    expect(await thrownBy(() => beforeLoadOf(HOME)(args))).toBe(suspended);
  });

  it('resolves nothing on a hover preload', async () => {
    expect(
      await thrownBy(() => beforeLoadOf(HOME)({ ...args, preload: true })),
    ).toBeUndefined();
    expect(requireOrgStatus).not.toHaveBeenCalled();
  });

  // D48: a 404 in place — the URL stays, nothing redirects, no toast.
  it('an unknown in-org path renders the 404 where it is', () => {
    const route = router.routesById[
      UNKNOWN as keyof typeof router.routesById
    ] as unknown as {
      options: { beforeLoad?: unknown; component?: unknown };
    };
    expect(route.options.beforeLoad).toBeUndefined();
    expect(route.options.component).toBe(
      router.routesById.__root__.options.notFoundComponent,
    );
    expect(notifyInfo).not.toHaveBeenCalled();
  });
});

describe('renamed URLs redirect to their new homes (D10, D69)', () => {
  const args = (
    params: Record<string, string> = {},
    search: Record<string, unknown> = {},
  ) => ({
    location: { href: '/', search },
    params,
    preload: false,
  });

  afterEach(() => {
    useOrganizationStore.setState({ organizationSlug: null });
  });

  it.each([
    ['/mfa', {}, { to: '/login/two-factor' }],
    ['/organization', {}, { to: '/workspaces' }],
    [
      '/organization/$organizationSlug/suspended',
      { organizationSlug: 'acme' },
      {
        to: '/organization/$organizationSlug/paused',
        params: { organizationSlug: 'acme' },
      },
    ],
    [
      '/organization/$organizationSlug/dashboard',
      { organizationSlug: 'acme' },
      {
        to: '/organization/$organizationSlug/automations',
        params: { organizationSlug: 'acme' },
      },
    ],
  ] as const)('%s redirects', async (id, params, target) => {
    const thrown = await thrownBy(() => beforeLoadOf(id)(args(params)));
    expect(isRedirect(thrown)).toBe(true);
    expect(thrown).toMatchObject({ options: { ...target, replace: true } });
  });

  it('/accept-invite carries the emailed token to /invite', async () => {
    const thrown = await thrownBy(() =>
      beforeLoadOf('/accept-invite/$invitationId')(
        args({ invitationId: 'inv_abc' }, { token: 'tok_123' }),
      ),
    );
    expect(thrown).toMatchObject({
      options: {
        to: '/invite/$invitationId',
        params: { invitationId: 'inv_abc' },
        search: { token: 'tok_123' },
      },
    });
  });

  it('/accept-invite without a token adds none', async () => {
    const thrown = await thrownBy(() =>
      beforeLoadOf('/accept-invite/$invitationId')(args({ invitationId: 'inv_abc' })),
    );
    expect(thrown).toMatchObject({ options: { search: {} } });
  });

  it("/unauthorized lands on the active organization's forbidden page", async () => {
    useOrganizationStore.setState({ organizationSlug: 'acme' });
    const thrown = await thrownBy(() => beforeLoadOf('/unauthorized')(args()));
    expect(thrown).toMatchObject({
      options: {
        to: '/organization/$organizationSlug/forbidden',
        params: { organizationSlug: 'acme' },
      },
    });
  });

  it('/unauthorized with no active organization goes to the resolver', async () => {
    const thrown = await thrownBy(() => beforeLoadOf('/unauthorized')(args()));
    expect(thrown).toMatchObject({ options: { to: '/' } });
  });
});
