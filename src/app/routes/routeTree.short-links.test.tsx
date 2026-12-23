import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import type { MeContext } from '@/shared/tenancy/me-context.ts';
import type { MyInvitation } from '@/shared/tenancy/my-invitations.ts';

import { createAppRouter } from './routeTree.tsx';

/*
 * The short links of emails sent before magnozy-be's links named the team (bug 30), opened
 * through the real route tree: the real sign-in guard, the real `/` decision and the real
 * table. Only the organization shell's own guards (membership, status, permission) are
 * doubles — they run on the full link a short one lands on, as they always did.
 */

const session = vi.hoisted(() => ({ ensureSessionContext: vi.fn() }));
const ensureMyInvitations = vi.hoisted(() => vi.fn());
vi.mock('@/shared/tenancy/session-context.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  ...session,
}));
vi.mock('@/shared/tenancy/my-invitations.ts', () => ({ ensureMyInvitations }));
vi.mock('@/shared/auth/service.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  awaitAuthBootstrap: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/core/security/gateway.ts', () => ({
  gatewayFromManifest: () => () => Promise.resolve(),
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

const CONVERSATION = 'igcv_a1b2c3d4e5f6g7h8i9j0k';
const AUTOMATION = 'aut_k3m9x2p7q4w8z1r5t6y0u';
const BROADCAST = 'bc_a1b2c3d4e5f6g7h8i9j0k';
const TEAM = '/organization/acme';
const CONNECTED_ACCOUNTS = 'settings/organization/connected-accounts';

/** Each short link and what it opens in the workspace `acme`: the path, then the hash. */
const SHORT_LINKS = [
  ['/health', `${TEAM}/automations`, ''],
  ['/instagram', `${TEAM}/automations`, CONNECTED_ACCOUNTS],
  ['/billing', `${TEAM}/automations`, 'settings/organization/billing'],
  ['/contacts', `${TEAM}/audience`, ''],
  ['/contacts/con_1', `${TEAM}/audience/con_1`, ''],
  ['/settings/members', `${TEAM}/automations`, 'settings/organization/members'],
  ['/inbox', `${TEAM}/inbox`, ''],
  [`/inbox/${CONVERSATION}`, `${TEAM}/inbox/${CONVERSATION}`, ''],
  ['/automations', `${TEAM}/automations`, ''],
  // An automation's own URL opens its builder, as its full link does.
  [`/automations/${AUTOMATION}`, `${TEAM}/automations/${AUTOMATION}/edit`, ''],
  ['/broadcasts', `${TEAM}/broadcasts`, ''],
  [`/broadcasts/${BROADCAST}`, `${TEAM}/broadcasts/${BROADCAST}`, ''],
] as const;

function meContext({
  type = 'TEAM',
  slug = 'acme',
  isOnboarded = true,
}: {
  type?: 'TEAM' | 'PERSONAL' | null;
  slug?: string | null;
  isOnboarded?: boolean;
} = {}): MeContext {
  return {
    user: {
      id: 'usr_1',
      email: 'a@b.test',
      isEmailVerified: true,
      isMfaEnabled: false,
      firstName: 'A',
      lastName: null,
      avatarUrl: null,
      status: 'ACTIVE',
      onboardingCompleted: isOnboarded,
      createdAt: 't',
      updatedAt: 't',
    },
    activeOrganization: type && {
      id: 'org_x',
      name: 'X',
      slug,
      type,
      status: 'ACTIVE',
      logoUrl: null,
      createdAt: 't',
      updatedAt: 't',
    },
    myPermissions: ['organization:read'],
    globalRole: null,
    organizations: [],
    deploymentFlags: { personalOrganizations: true, teamOrganizations: true },
    personalOrganizationId: null,
  };
}

/** Open a link as a cold visit: a new router on that address. */
async function visit(href: string) {
  window.history.pushState(null, '', href);
  const router = createAppRouter();
  await router.load();
  return router;
}

/** Whether the visit ended on the "Page not found" page of the root. */
function isNotFound(router: Awaited<ReturnType<typeof visit>>): boolean {
  return router.state.matches.at(-1)?.routeId === '/$';
}

describe('the short links of older emails (bug 30)', () => {
  beforeEach(() => {
    useAuthStore.setState({ isAuthenticated: true });
    session.ensureSessionContext.mockResolvedValue(meContext());
    ensureMyInvitations.mockResolvedValue([]);
  });

  afterEach(() => {
    useAuthStore.setState({ isAuthenticated: false });
    window.history.pushState(null, '', '/');
  });

  it.each(SHORT_LINKS)('%s opens %s (hash "%s")', async (link, path, hash) => {
    const { location } = (await visit(link)).state;
    expect(location.pathname).toBe(path);
    expect(location.hash).toBe(hash);
  });

  it.each(SHORT_LINKS)(
    '%s asks a signed-out person to sign in, then opens %s (hash "%s")',
    async (link, path, hash) => {
      useAuthStore.setState({ isAuthenticated: false });
      const router = await visit(link);
      expect(router.state.location.pathname).toBe('/login');
      expect(router.state.location.search).toEqual({ redirect: link });
      expect(session.ensureSessionContext).not.toHaveBeenCalled();

      // What the sign-in form does once the session is there (AuthEmailPanel).
      useAuthStore.setState({ isAuthenticated: true });
      await router.navigate({ to: link, replace: true });
      expect(router.state.location.pathname).toBe(path);
      expect(router.state.location.hash).toBe(hash);
    },
  );

  it('keeps the search and the hash of a link to a page', async () => {
    const { location } = (await visit(`/inbox/${CONVERSATION}?q=price#latest`)).state;
    expect(location.pathname).toBe(`${TEAM}/inbox/${CONVERSATION}`);
    expect(location.search).toMatchObject({ q: 'price' });
    expect(location.hash).toBe('latest');
  });

  it.each([
    ['no workspace', meContext({ type: null }), '/workspaces'],
    ['a personal workspace', meContext({ type: 'PERSONAL', slug: null }), '/workspaces'],
    [
      'onboarding still to finish',
      meContext({ type: null, isOnboarded: false }),
      '/onboarding',
    ],
  ])('sends someone with %s where `/` does', async (_case, context, path) => {
    session.ensureSessionContext.mockResolvedValue(context);
    for (const link of ['/billing', `/inbox/${CONVERSATION}`, '/']) {
      expect((await visit(link)).state.location.pathname, link).toBe(path);
    }
  });

  it('a pending invitation holds up `/`, never a link to a page of the workspace', async () => {
    ensureMyInvitations.mockResolvedValue([{ id: 'inv_x' } as MyInvitation]);
    expect((await visit('/')).state.location.pathname).toBe('/workspaces');
    expect((await visit('/broadcasts')).state.location.pathname).toBe(
      `${TEAM}/broadcasts`,
    );
  });

  it.each([
    '/foo',
    '/healthx',
    '/health/anything',
    '/billing/invoices',
    '/settings',
    '/settings/billing',
    '/settings/members/mem_1',
    // Meta's data-deletion status link is not the connected accounts.
    '/instagram/data-deletion?code=abc',
    // Names every JavaScript object has.
    '/constructor',
  ])('%s is still "Page not found", signed in or not', async (link) => {
    for (const isAuthenticated of [true, false]) {
      useAuthStore.setState({ isAuthenticated });
      const router = await visit(link);
      expect(isNotFound(router)).toBe(true);
      expect(router.state.location.href).toBe(link);
    }
  });

  it.each([
    '/inbox//elsewhere.test',
    '/inbox/https:%2F%2Felsewhere.test',
    '/inbox/%5Celsewhere.test',
  ])('%s stays inside the workspace', async (link) => {
    const router = await visit(link);
    expect(router.state.location.pathname.startsWith(`${TEAM}/inbox/`)).toBe(true);
    expect(window.location.origin).toBe(new URL(router.origin ?? '').origin);
  });
});
