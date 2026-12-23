import {
  createRootRoute,
  createRoute,
  createRouter,
  type ErrorComponentProps,
  HeadContent,
  lazyRouteComponent,
  notFound,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import { Suspense } from 'react';

import {
  requireOrgStatus,
  requireProvisionedWorkspace,
  requireSuspendedOrgStatus,
  requireTeamDeployment,
  resolveActiveOrg,
} from '@/app/guards/org-gates.ts';
import { requireOnboardingWorkspace } from '@/app/guards/route-guards.ts';
import { CriticalUpdateNoticeLazy } from '@/app/version/CriticalUpdateNoticeLazy.tsx';
import { redirectIfAuthenticated, requireAuth } from '@/core/rbac/guards.ts';
import { toGateContext } from '@/core/security/gate-context.ts';
import { gatewayFromManifest } from '@/core/security/gateway.ts';
import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import { onceAsync } from '@/lib/lazy-module.ts';
import {
  organizationAutomations,
  organizationForbidden,
  organizationPaused,
  organizationPicker,
} from '@/lib/routes/builders.ts';
import {
  APP_DESCRIPTION,
  APP_TITLE,
  composePageTitle,
  manifestHead,
} from '@/lib/routes/page-head.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';
import { parseInvitationIdParam, parseOAuthProviderParam } from '@/lib/routes/params.ts';
import { manifest as callbackManifest } from '@/pages/callback/callback.manifest.ts';
import { validateCallbackSearch } from '@/pages/callback/callback.search.ts';
import { manifest as callbackErrorManifest } from '@/pages/callback-error/callback-error.manifest.ts';
import { validateCallbackErrorSearch } from '@/pages/callback-error/callback-error.search.ts';
import { manifest as inviteManifest } from '@/pages/invite/invite.manifest.ts';
import { validateInviteSearch } from '@/pages/invite/invite.search.ts';
import { manifest as loginManifest } from '@/pages/login/login.manifest.ts';
import { validateLoginSearch } from '@/pages/login/login.search.ts';
import { manifest as twoFactorManifest } from '@/pages/login/two-factor/two-factor.manifest.ts';
import { manifest as onboardingManifest } from '@/pages/onboarding/onboarding.manifest.ts';
import { validateOnboardingSearch } from '@/pages/onboarding/onboarding.search.ts';
import { manifest as audienceContactManifest } from '@/pages/organization/$organizationSlug/audience/$contactId/contact-id.manifest.ts';
import { manifest as audienceManifest } from '@/pages/organization/$organizationSlug/audience/audience.manifest.ts';
import { validateAudienceSearch } from '@/pages/organization/$organizationSlug/audience/audience.search.ts';
import { manifest as automationIdManifest } from '@/pages/organization/$organizationSlug/automations/$automationId/automation-id.manifest.ts';
import { manifest as automationEditManifest } from '@/pages/organization/$organizationSlug/automations/$automationId/edit/edit.manifest.ts';
import { validateEditSearch } from '@/pages/organization/$organizationSlug/automations/$automationId/edit/edit.search.ts';
import { manifest as automationsManifest } from '@/pages/organization/$organizationSlug/automations/automations.manifest.ts';
import { validateAutomationsSearch } from '@/pages/organization/$organizationSlug/automations/automations.search.ts';
import { manifest as automationCreateManifest } from '@/pages/organization/$organizationSlug/automations/create/create.manifest.ts';
import { manifest as broadcastManifest } from '@/pages/organization/$organizationSlug/broadcasts/$broadcastId/broadcast-id.manifest.ts';
import { manifest as broadcastEditManifest } from '@/pages/organization/$organizationSlug/broadcasts/$broadcastId/edit/edit.manifest.ts';
import { manifest as broadcastsManifest } from '@/pages/organization/$organizationSlug/broadcasts/broadcasts.manifest.ts';
import { validateBroadcastsSearch } from '@/pages/organization/$organizationSlug/broadcasts/broadcasts.search.ts';
import { manifest as broadcastCreateManifest } from '@/pages/organization/$organizationSlug/broadcasts/create/create.manifest.ts';
import { manifest as connectManifest } from '@/pages/organization/$organizationSlug/connect/connect.manifest.ts';
import { validateConnectSearch } from '@/pages/organization/$organizationSlug/connect/connect.search.ts';
import { manifest as forbiddenManifest } from '@/pages/organization/$organizationSlug/forbidden/forbidden.manifest.ts';
import { manifest as inboxConversationManifest } from '@/pages/organization/$organizationSlug/inbox/$conversationId/conversation-id.manifest.ts';
import { manifest as inboxManifest } from '@/pages/organization/$organizationSlug/inbox/inbox.manifest.ts';
import { validateInboxSearch } from '@/pages/organization/$organizationSlug/inbox/inbox.search.ts';
import { manifest as organizationShellManifest } from '@/pages/organization/$organizationSlug/organization-slug.manifest.ts';
import { manifest as pausedManifest } from '@/pages/organization/$organizationSlug/paused/paused.manifest.ts';
import { manifest as workspacesManifest } from '@/pages/workspaces/workspaces.manifest.ts';
import { awaitAuthBootstrap } from '@/shared/auth/service.ts';
import { AppearanceDialogLazy } from '@/shared/components/AppearanceDialog/index.ts';
import { AppSplashSlotLazy } from '@/shared/components/AppSplashSlot/index.ts';
import { ConsentBannerLazy } from '@/shared/components/ConsentBanner/index.ts';
import { FullPageSpinner } from '@/shared/components/FullPageSpinner/index.ts';
import { OfflineIndicator } from '@/shared/components/OfflineIndicator/index.ts';
import { RouteAnnouncer } from '@/shared/components/RouteAnnouncer/index.ts';
import { RouteErrorBoundary } from '@/shared/components/RouteErrorBoundary/index.ts';
import { RouteProgressBar } from '@/shared/components/RouteProgressBar/index.ts';
import { SettingsModalLazy } from '@/shared/components/SettingsModal/index.ts';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { AppError } from '@/shared/errors/AppError.ts';
import { FRONTEND_ERROR_CODES } from '@/shared/errors/frontend-error-codes.ts';
import { AppToaster } from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { inviteTokenOf } from '@/shared/tenancy/invite-token-stash.ts';
import { resolveRootRedirect } from '@/shared/tenancy/organization-resolver.ts';

import { ErrorBoundary } from './ErrorBoundary.tsx';
import { localizedRoute } from './localized-route.ts';

// ── Lazy components ──
// lazyRouteComponent (not React.lazy): the router can call `.preload()` on
// these, which is what makes `defaultPreload: 'intent'` actually fetch the
// island's chunk on hover/touch. Suspension is handled by the router's
// defaultPendingComponent. `localizedRoute` loads an island's copy with it.

const AuthLayout = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.auth],
    () => import('@/shared/layouts/AuthLayout/index.ts'),
  ),
  'AuthLayout',
);
const LoginPage = lazyRouteComponent(
  localizedRoute([I18N_NAMESPACES.auth], () => import('@/pages/login/login.route.tsx')),
  'Component',
);
const TwoFactorPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.auth],
    () => import('@/pages/login/two-factor/two-factor.route.tsx'),
  ),
  'Component',
);
const CallbackPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.auth],
    () => import('@/pages/callback/callback.route.tsx'),
  ),
  'Component',
);
const CallbackErrorPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.auth],
    () => import('@/pages/callback-error/callback-error.route.tsx'),
  ),
  'Component',
);
const OnboardingPage = lazyRouteComponent(
  localizedRoute(
    [
      I18N_NAMESPACES.onboarding,
      I18N_NAMESPACES.auth,
      I18N_NAMESPACES.settings,
      I18N_NAMESPACES.connect,
    ],
    () => import('@/pages/onboarding/onboarding.route.tsx'),
  ),
  'Component',
);
const InvitePage = lazyRouteComponent(
  localizedRoute([I18N_NAMESPACES.auth], () => import('@/pages/invite/invite.route.tsx')),
  'Component',
);
const WorkspacesPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.auth],
    () => import('@/pages/workspaces/workspaces.route.tsx'),
  ),
  'Component',
);
// The org shell's nav and ⌘K read the `app` vocabulary, so it loads with the shell.
const OrganizationShell = lazyRouteComponent(
  localizedRoute([I18N_NAMESPACES.app], () => import('./OrganizationShell.tsx')),
  'Component',
);
const PausedPage = lazyRouteComponent(
  () => import('@/pages/organization/$organizationSlug/paused/paused.route.tsx'),
  'Component',
);
const ForbiddenPage = lazyRouteComponent(
  () => import('@/pages/organization/$organizationSlug/forbidden/forbidden.route.tsx'),
  'Component',
);
const AutomationsPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.automations],
    () =>
      import('@/pages/organization/$organizationSlug/automations/automations.route.tsx'),
  ),
  'Component',
);
const AutomationCreatePage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.automations],
    () =>
      import('@/pages/organization/$organizationSlug/automations/create/create.route.tsx'),
  ),
  'Component',
);
const AutomationIdLayout = lazyRouteComponent(
  () =>
    import('@/pages/organization/$organizationSlug/automations/$automationId/automation-id.route.tsx'),
  'Component',
);
const AutomationEditPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.automations, I18N_NAMESPACES.automationBuilder],
    () =>
      import('@/pages/organization/$organizationSlug/automations/$automationId/edit/edit.route.tsx'),
  ),
  'Component',
);
const ConnectPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.connect],
    () => import('@/pages/organization/$organizationSlug/connect/connect.route.tsx'),
  ),
  'Component',
);
const InboxPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.inbox],
    () => import('@/pages/organization/$organizationSlug/inbox/inbox.route.tsx'),
  ),
  'Component',
);
const InboxConversationPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.inbox],
    () =>
      import('@/pages/organization/$organizationSlug/inbox/$conversationId/conversation-id.route.tsx'),
  ),
  'Component',
);
const AudiencePage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.audience],
    () => import('@/pages/organization/$organizationSlug/audience/audience.route.tsx'),
  ),
  'Component',
);
const AudienceContactPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.audience],
    () =>
      import('@/pages/organization/$organizationSlug/audience/$contactId/contact-id.route.tsx'),
  ),
  'Component',
);
const BroadcastsPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.broadcasts],
    () =>
      import('@/pages/organization/$organizationSlug/broadcasts/broadcasts.route.tsx'),
  ),
  'Component',
);
const BroadcastCreatePage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.broadcasts],
    () =>
      import('@/pages/organization/$organizationSlug/broadcasts/create/create.route.tsx'),
  ),
  'Component',
);
const BroadcastPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.broadcasts],
    () =>
      import('@/pages/organization/$organizationSlug/broadcasts/$broadcastId/broadcast-id.route.tsx'),
  ),
  'Component',
);
const BroadcastEditPage = lazyRouteComponent(
  localizedRoute(
    [I18N_NAMESPACES.broadcasts],
    () =>
      import('@/pages/organization/$organizationSlug/broadcasts/$broadcastId/edit/edit.route.tsx'),
  ),
  'Component',
);
const NotFoundPage = lazyRouteComponent(
  () => import('@/app/routes/NotFoundPage.tsx'),
  'Component',
);
const PublicLayout = lazyRouteComponent(
  () => import('@/shared/layouts/PublicLayout/index.ts'),
  'PublicLayout',
);

/** The auth layout's chunk — the sign-in screen's frame. */
function preloadAuthShell(): Promise<unknown> {
  return Promise.resolve(AuthLayout.preload?.());
}

/**
 * A signed-in shell's own island. The shell route renders its island inside a
 * component of its own (the spinner while the session loads), which the
 * router's chunk preloader never sees: unwarmed, the lazy island suspended
 * through `use()` on its first render and React warned on every cold entry
 * into an organization that it "did not call use() when it finished" — and the
 * spinner flashed once more. The island carries the app shell itself.
 */
function preloadAppShell(island: {
  preload?: () => Promise<void> | undefined;
}): Promise<unknown> {
  return Promise.resolve(island.preload?.());
}

/**
 * Warm the chunks a cold load is about to need, WHILE the auth bootstrap is in
 * flight — called once from `main.tsx`.
 *
 * Every entry route awaits `/auth/refresh` in `beforeLoad` before the router
 * loads a single component, so the destination's chunks were requested only
 * after the network had answered: guard, THEN chunks. None of that depends on
 * the answer. `likelySignedIn` is a hint,
 * not a decision — it only picks which side to warm first, and being wrong costs
 * a few idle kilobytes; the guards still decide where the user actually lands.
 * `signingIn` is the OAuth hand-off, whose code exchange `main.tsx` has already
 * started: it warms the callback page and the signed-in shell that sign-in lands on.
 *
 * Failures are swallowed on purpose: this is speculation. The router loads the
 * same chunks again through the normal path, where a failure has an error
 * boundary and a Retry (`onceAsync` and the route loaders do not cache a
 * rejection).
 */
export function preloadBootRoutes(hint: {
  likelySignedIn: boolean;
  signingIn?: boolean;
  /** The boot URL's path: a returning visitor warms the page it names. */
  pathname?: string;
}): void {
  let warm: unknown[];
  if (hint.signingIn) warm = [CallbackPage.preload?.(), preloadSignedInShell()];
  else if (hint.likelySignedIn) warm = [preloadReturningVisit(hint.pathname ?? '/')];
  else warm = [preloadAuthShell(), LoginPage.preload?.()];
  Promise.all(warm).catch(() => undefined);
}

/**
 * Warm the chunks a returning visitor's boot URL lands on, all at once.
 *
 * @remarks
 * - **Why:** a returning visitor has finished onboarding and asks for a page by
 *   its URL — a bookmarked room, a reload, a link to one automation. Warming
 *   onboarding first ({@link preloadSignedInShell}'s order, right for a FIRST
 *   sign-in) held the shell and the page back until onboarding had arrived, and
 *   the page warmed was always the automations list, whatever the URL named.
 * - **How:** the router's own match of the path, and its own chunk loader, for
 *   every route on it — plus the shell's island, which the shell route renders
 *   inside a component of its own (see {@link preloadAppShell}). A path outside
 *   an organization (`/`, which the resolver sends to the active organization's
 *   home) warms that home: the shell and the automations list.
 * - **Being wrong is cheap:** the guards still decide where the visit lands;
 *   failures settle quietly and the router loads the same chunks again through
 *   the normal path, where an error boundary and a Retry exist.
 */
function preloadReturningVisit(pathname: string): Promise<unknown> {
  const [matchedRoutes] = router.getMatchedRoutes(pathname);
  const warm: unknown[] = [OrganizationShell.preload?.(), loadShellDataPrefetch()];
  if (matchedRoutes.includes(organizationShellRoute)) {
    warm.push(...matchedRoutes.map((route) => router.loadRouteChunk(route)));
  } else {
    warm.push(AutomationsPage.preload?.());
  }
  return Promise.allSettled(warm);
}

/** The shell's first-read prefetch, a chunk of its own (see `shell-data-prefetch.ts`). */
const loadShellDataPrefetch = onceAsync(() => import('./shell-data-prefetch.ts'));

/** Prefetch the shell's first read for the active organization; nothing before one is set. */
async function prefetchShellData(): Promise<void> {
  const { organizationId } = useOrganizationStore.getState();
  if (organizationId === null) return;
  const { prefetchShellData: prefetch } = await loadShellDataPrefetch();
  await prefetch(organizationId);
}

/**
 * Warm the chunks a successful sign-in lands on.
 *
 * @remarks
 * - **Why:** {@link preloadBootRoutes} runs once, at boot, and a first-time
 *   visitor has no session hint — so it warms the PUBLIC side and the signed-in
 *   shell is not fetched until after the post-login navigation has already
 *   happened — on the far side of the login exchange, with the user already
 *   committed and watching a transition.
 * - **When:** the moment the visitor submits an email — a declaration of intent
 *   to sign in. They then spend seconds finding a six-character code in their inbox,
 *   which is otherwise dead air on a warm connection.
 * - **Being wrong is cheap:** a visitor who abandons the form has spent idle
 *   bandwidth on chunks the guards would never have shown them, exactly as the
 *   boot-time hint already risks. Failures are swallowed for the same reason —
 *   this is speculation, and the router re-requests through the normal path
 *   where an error boundary and a Retry exist.
 */
export async function preloadSignedInShell(): Promise<void> {
  /*
   * Onboarding first, then the organization.
   *
   * A FIRST sign-in — the case this warm-up exists for, since a returning user
   * already had the shells warmed at boot — lands on onboarding, not in a
   * organization. It is also the smallest of the three. Starting all three at once
   * lets the much heavier org shell and its home page compete with it for the same
   * connections, so the one chunk most likely to be needed can arrive last.
   *
   * `allSettled`, not `all`: one destination failing to warm says nothing about
   * the others, and there is no failure worth catching — the router re-requests
   * every chunk through the normal path, where an error boundary and a Retry
   * exist. It also means this never rejects, so callers need no catch.
   */
  await Promise.allSettled([OnboardingPage.preload?.()]);
  await Promise.allSettled([OrganizationShell.preload?.(), AutomationsPage.preload?.()]);
}

// ── Root ──
const rootRoute = createRootRoute({
  head: () => ({
    meta: [{ title: APP_TITLE }, { name: 'description', content: APP_DESCRIPTION }],
  }),
  component: () => (
    <>
      <HeadContent />
      {/* Top progress bar for in-app navigations (e.g. org switch) — feedback
          without blanking the page to a full-screen spinner. */}
      <RouteProgressBar />
      <div className="bg-background text-foreground min-h-screen">
        {/* Settings is ready alongside every authenticated app outlet. */}
        <SettingsModalLazy />
      </div>
      {/* The Appearance drawer — opened via useUIStore from the Account menu's
          "Appearance & language" row. Mounted at the ROOT: without its own
          boundary a throw in here reached the global fallback and replaced the
          entire app. Silent, because an overlay has nowhere in the layout to put
          an error card — the drawer just is not there, and the throw is reported. */}
      <SectionErrorBoundary
        title={i18n.t(ERRORS_KEYS.widget.appearance, { ns: ERRORS_NS })}
        variant="silent"
      >
        <AppearanceDialogLazy />
      </SectionErrorBoundary>
      {/* Dedicated Language & region dialog — mirrors Appearance, opened via useUIStore. */}
      <OfflineIndicator />
      {/* "Update required" — a critical update counting down (core/version/check.ts).
          At the root so the sign-in screens get it too. Lazy: almost no load shows it. */}
      <CriticalUpdateNoticeLazy />
      {/* aria-live announcer: reads the new document.title on navigation. */}
      <RouteAnnouncer />
      {/* Cookie-consent gate for analytics (PostHog). Lazy: only an undecided
          visitor ever needs the card, so it stays out of the entry chunk. */}
      <ConsentBannerLazy />
      <AppToaster />
      {/* The boot splash's React slot (KICKOFF §6.1): the greeting block and the
          offline hold, rendered into the HTML #app-splash. Lazy — gone with it. */}
      <AppSplashSlotLazy />
    </>
  ),
  // The lazy page itself, never wrapped in an arrow: the router warms a notFoundComponent's
  // chunk through its `preload` before a notFound() renders it. Wrapped, a guard's notFound()
  // (an unknown or inaccessible organization slug) rendered it cold, suspending through `use()`.
  notFoundComponent: NotFoundPage,
  errorComponent: ({ error }) => <ErrorBoundary error={error} />,
});

// ── Auth shell ──
// Pathless layout route (`id`, not `path`): mounts the AuthLayout (the launch's
// sign-in canvas) once over every auth page; the pages keep their top-level URLs
// (/login, …).
// AuthLayout is rendered inside a custom component (it wraps Outlet), so it
// keeps a local Suspense boundary — the router only manages route components.
const authShellRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'auth-shell',
  // Guest-only gateway (FE-18): a signed-in user never sees any auth page —
  // one redirect here covers every child (login, two-factor, …).
  beforeLoad: async () => {
    await redirectIfAuthenticated();
  },
  // Nested layouts are invisible to the router's component preloader: the
  // layout is rendered inside this route's own component, so its loader warms it.
  loader: () => preloadAuthShell(),
  component: () => (
    <Suspense fallback={<FullPageSpinner />}>
      <AuthLayout>
        <Outlet />
      </AuthLayout>
    </Suspense>
  ),
  errorComponent: RouteErrorBoundary,
});

// ── Public ──
const loginRoute = createRoute({
  getParentRoute: () => authShellRoute,
  path: '/login',
  head: manifestHead(loginManifest),
  validateSearch: validateLoginSearch,
  component: LoginPage,
  errorComponent: RouteErrorBoundary,
});

const twoFactorRoute = createRoute({
  getParentRoute: () => authShellRoute,
  path: '/login/two-factor',
  head: manifestHead(twoFactorManifest),
  component: TwoFactorPage,
  errorComponent: RouteErrorBoundary,
});

// ── Renamed URLs (D10) ──
// Each old URL answers with a redirect to its new home, so bookmarks, emailed
// links and the backend's older templates keep working. No UI of their own.
const legacyMfaRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mfa',
  beforeLoad: () => {
    throw redirect({ to: '/login/two-factor', replace: true });
  },
  component: () => null,
});

const legacyAcceptInviteRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/accept-invite/$invitationId',
  beforeLoad: ({ params, location }) => {
    // The emailed link's single-use token rides along: it is the URL's whole point.
    const token = inviteTokenOf(location.search);
    throw redirect({
      to: '/invite/$invitationId',
      params: { invitationId: params.invitationId },
      search: token ? { token } : {},
      replace: true,
    });
  },
  component: () => null,
});

const legacyOrganizationPickerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/organization',
  beforeLoad: () => {
    throw redirect({ ...organizationPicker(), replace: true });
  },
  component: () => null,
});

// `/unauthorized` is where the RBAC guards (`core/rbac/guards.ts`, `useRBAC`,
// `RBACGuard`) still send a denial: it resolves to the active organization's
// `forbidden/` — the no-access page lives inside the workspace it is about —
// or to `/` when no organization is active (the resolver then decides).
const unauthorizedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/unauthorized',
  beforeLoad: ({ preload }) => {
    if (preload) return;
    const { organizationSlug } = useOrganizationStore.getState();
    if (organizationSlug) {
      throw redirect({ ...organizationForbidden(organizationSlug), replace: true });
    }
    throw redirect({ to: '/', replace: true });
  },
  component: () => null,
});

// ── Sign-in failed (/auth/callback-error) ──
// The provider came back cancelled or with an error. Public, full-bleed: the
// status frame covers the viewport, so it needs no shell of its own.
const callbackErrorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth/callback-error',
  head: manifestHead(callbackErrorManifest),
  validateSearch: validateCallbackErrorSearch,
  component: CallbackErrorPage,
  errorComponent: RouteErrorBoundary,
});

// One provider-specific OAuth return URL per third party (/callback/google,
// /callback/github, …) — the landing page forwards code+state to the backend.

// ── Public shell ──
// Pathless layout for callback, onboarding and invite —
// the signed-out canvas without the sign-in form's card or the app shell.
const publicShellRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'public-shell',
  loader: () => PublicLayout.preload?.(),
  component: () => (
    <Suspense fallback={<FullPageSpinner />}>
      <PublicLayout />
    </Suspense>
  ),
  errorComponent: RouteErrorBoundary,
});

const callbackRoute = createRoute({
  getParentRoute: () => publicShellRoute,
  path: '/callback/$provider',
  head: manifestHead(callbackManifest),
  validateSearch: validateCallbackSearch,
  beforeLoad: ({ params }) => {
    if (!parseOAuthProviderParam(params.provider)) throw notFound();
  },
  component: CallbackPage,
  errorComponent: RouteErrorBoundary,
});

const onboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/onboarding',
  head: manifestHead(onboardingManifest),
  validateSearch: validateOnboardingSearch,
  beforeLoad: async ({ location }) => {
    await requireAuth(location.href);
    await requireOnboardingWorkspace();
  },
  component: OnboardingPage,
  errorComponent: RouteErrorBoundary,
});

const inviteRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/invite/$invitationId',
  head: manifestHead(inviteManifest),
  validateSearch: validateInviteSearch,
  beforeLoad: async ({ params, preload }) => {
    if (!parseInvitationIdParam(params.invitationId)) throw notFound();
    if (preload) return;
    // Public (workspace-invitation.md): a guest sees "Sign in to continue" on
    // the card instead of a bounce, so nothing here requires a session. It only
    // waits for the boot to settle, so the preview goes out with the bearer
    // when there is one — that is how magnozy-be tells signed-in from signed-out
    // and the right account from the wrong one.
    await awaitAuthBootstrap();
  },
  component: InvitePage,
  errorComponent: RouteErrorBoundary,
});

// ── Index resolver ──
// `/` keeps no UI: onboarding first, then the active organization's home (the
// member's role home), else the `/workspaces` picker (routing-and-tenancy.md §2).
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: async ({ location, preload }) => {
    // Resolving `/` triggers fetches and always throws a redirect — pointless
    // (and side-effectful) for hover preloads.
    if (preload) return;
    await requireAuth(location.href);
    throw redirect(await resolveRootRedirect());
  },
  component: () => null,
});

// ── Workspace picker (/workspaces) ──
const workspacesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/workspaces',
  head: manifestHead(workspacesManifest),
  beforeLoad: async ({ location, preload }) => {
    if (preload) return;
    await requireAuth(location.href);
    await requireProvisionedWorkspace({ params: {}, redirectFrom: location.href });
  },
  component: WorkspacesPage,
  errorComponent: RouteErrorBoundary,
});

// ── Organization shell (/organization/$organizationSlug) ──
// The URL is the single source of truth for organization context: the guard
// chain validates the param, confirms membership (404 otherwise), syncs the
// derived store, and refetches per-organization permissions on change. A
// member refused a paused team sees its paused page (the error component).
const organizationShellRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/organization/$organizationSlug',
  head: manifestHead(organizationShellManifest),
  beforeLoad: async ({ location, params, preload }) => {
    if (preload) return;
    await requireAuth(location.href);
    requireTeamDeployment({ params });
    await requireProvisionedWorkspace({ params, redirectFrom: location.href });
    await resolveActiveOrg({ params });
  },
  // The shell's island (with the AppLayout in it), fetched alongside the
  // route's own chunks rather than after the layout mounts (preloadAppShell).
  // Its first read (the workspace's accounts) starts beside them (prefetchShellData).
  loader: () => {
    void prefetchShellData();
    return preloadAppShell(OrganizationShell);
  },
  component: function OrganizationShellRoute() {
    const isLoading = useAuthStore((s) => s.isLoading);
    if (isLoading) return <FullPageSpinner />;
    return (
      <Suspense fallback={<FullPageSpinner />}>
        <OrganizationShell />
      </Suspense>
    );
  },
  // A switch into a team the person's own list marks paused, refused (`requireOrganizationContext`),
  // is that team's paused page — without "Open billing": the switch never landed, so the
  // permissions loaded are still the previous team's. Anything else is the route error screen
  // every other route shows.
  errorComponent: function OrganizationShellError(props: Readonly<ErrorComponentProps>) {
    const paused =
      props.error instanceof AppError &&
      props.error.code === FRONTEND_ERROR_CODES.ORGANIZATION_PAUSED;
    return paused ? <PausedPage canBill={false} /> : <RouteErrorBoundary {...props} />;
  },
});

// Runs the standard leaf gateway (session → module → permission), then the
// INVERSE of `requireOrgStatus`. It stays outside `requireOrgStatus` on purpose
// — a suspended organization must render its blocked state without
// redirect-looping — but "outside" used to mean unguarded in both directions,
// so an active organization could be told it was suspended just by typing the
// URL. `requireSuspendedOrgStatus` closes the other half: the two guards
// partition the status space, so neither can bounce into the other.
const organizationPausedRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: 'paused',
  head: manifestHead(pausedManifest),
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    await gatewayFromManifest(pausedManifest)(toGateContext(location, params));
    requireSuspendedOrgStatus({ params });
  },
  component: PausedPage,
  errorComponent: RouteErrorBoundary,
});

// The old `suspended` URL (D10) — its guards run on `paused/` after the hop.
const legacyOrganizationSuspendedRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: 'suspended',
  beforeLoad: ({ params }) => {
    throw redirect({ ...organizationPaused(params.organizationSlug), replace: true });
  },
  component: () => null,
});

// The old `dashboard` URL — the org home is Automations now (D69).
const legacyOrganizationDashboardRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: 'dashboard',
  beforeLoad: ({ params }) => {
    throw redirect({
      ...organizationAutomations(params.organizationSlug),
      replace: true,
    });
  },
  component: () => null,
});

// The no-access page (D10 — `/unauthorized` resolves here). The gateway only:
// no permission and no status guard, so the page that explains a denial can
// never itself be denied, nor bounce a paused workspace.
const organizationForbiddenRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: 'forbidden',
  head: manifestHead(forbiddenManifest),
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    await gatewayFromManifest(forbiddenManifest)(toGateContext(location, params));
  },
  component: ForbiddenPage,
  errorComponent: RouteErrorBoundary,
});

// ── Organization home ──
// The org index lands on Automations (D69); an unknown in-org path is a 404 in
// place. The leaf pattern: the org status guard, then the gateway (session →
// module → permission) — a paused team goes to its paused page before any
// permission is asked: its Owner keeps only `organization:read`/`update`, so a
// permission check first answered them with the no-access page.
const organizationIndexRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: '/',
  beforeLoad: ({ params, preload }) => {
    if (preload) return;
    // A paused organization goes to its blocked state, never to Automations.
    requireOrgStatus({ params });
    throw redirect(organizationAutomations(params.organizationSlug));
  },
  component: () => null,
  errorComponent: RouteErrorBoundary,
});

// An unknown path inside a workspace is a 404 in place (page-not-found.md, D48):
// the status layout covers the shell, and the URL the person typed stays put.
// It used to redirect to the workspace home with a toast, which read as if the
// link had worked.
const organizationNotFoundRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: '$',
  head: () => ({
    meta: [
      {
        title: composePageTitle(
          i18n.t(ERRORS_KEYS.route.pageNotFound, { ns: ERRORS_NS }),
        ),
      },
    ],
  }),
  component: NotFoundPage,
  errorComponent: RouteErrorBoundary,
});

const organizationAutomationsRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: 'automations',
  head: manifestHead(automationsManifest),
  staticData: { manifest: automationsManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(automationsManifest)(toGateContext(location, params));
  },
  validateSearch: validateAutomationsSearch,
  component: AutomationsPage,
  errorComponent: RouteErrorBoundary,
});

// The start picker — a sheet over the list (URL-driven dialog).
const automationCreateRoute = createRoute({
  getParentRoute: () => organizationAutomationsRoute,
  path: 'create',
  head: manifestHead(automationCreateManifest),
  staticData: { manifest: automationCreateManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    await gatewayFromManifest(automationCreateManifest)(toGateContext(location, params));
  },
  component: AutomationCreatePage,
  errorComponent: RouteErrorBoundary,
});

const automationIdRoute = createRoute({
  getParentRoute: () => organizationAutomationsRoute,
  path: '$automationId',
  staticData: { manifest: automationIdManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    await gatewayFromManifest(automationIdManifest)(toGateContext(location, params));
  },
  component: AutomationIdLayout,
  errorComponent: RouteErrorBoundary,
});

// An automation's own URL opens its builder.
const automationIdIndexRoute = createRoute({
  getParentRoute: () => automationIdRoute,
  path: '/',
  beforeLoad: ({ params }) => {
    throw redirect({
      to: '/organization/$organizationSlug/automations/$automationId/edit',
      params,
      replace: true,
    });
  },
});

// The builder — a sheet over the list (URL-driven dialog); id `new` is a fresh draft.
const automationEditRoute = createRoute({
  getParentRoute: () => automationIdRoute,
  path: 'edit',
  head: manifestHead(automationEditManifest),
  staticData: { manifest: automationEditManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    await gatewayFromManifest(automationEditManifest)(toGateContext(location, params));
  },
  validateSearch: validateEditSearch,
  component: AutomationEditPage,
  errorComponent: RouteErrorBoundary,
});

// Connect Instagram — a URL-driven sheet (D7).
const organizationConnectRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: 'connect',
  head: manifestHead(connectManifest),
  staticData: { manifest: connectManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(connectManifest)(toGateContext(location, params));
  },
  validateSearch: validateConnectSearch,
  component: ConnectPage,
  errorComponent: RouteErrorBoundary,
});

// ── Inbox, Audience, Broadcasts (L31–L36) ──
const organizationInboxRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: 'inbox',
  head: manifestHead(inboxManifest),
  staticData: { manifest: inboxManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(inboxManifest)(toGateContext(location, params));
  },
  validateSearch: validateInboxSearch,
  component: InboxPage,
  errorComponent: RouteErrorBoundary,
});

const inboxConversationRoute = createRoute({
  getParentRoute: () => organizationInboxRoute,
  path: '$conversationId',
  head: manifestHead(inboxConversationManifest),
  staticData: { manifest: inboxConversationManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(inboxConversationManifest)(toGateContext(location, params));
  },
  validateSearch: validateInboxSearch,
  component: InboxConversationPage,
  errorComponent: RouteErrorBoundary,
});

const organizationAudienceRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: 'audience',
  head: manifestHead(audienceManifest),
  staticData: { manifest: audienceManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(audienceManifest)(toGateContext(location, params));
  },
  validateSearch: validateAudienceSearch,
  component: AudiencePage,
  errorComponent: RouteErrorBoundary,
});

const audienceContactRoute = createRoute({
  getParentRoute: () => organizationAudienceRoute,
  path: '$contactId',
  head: manifestHead(audienceContactManifest),
  staticData: { manifest: audienceContactManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(audienceContactManifest)(toGateContext(location, params));
  },
  validateSearch: validateAudienceSearch,
  component: AudienceContactPage,
  errorComponent: RouteErrorBoundary,
});

const organizationBroadcastsRoute = createRoute({
  getParentRoute: () => organizationShellRoute,
  path: 'broadcasts',
  head: manifestHead(broadcastsManifest),
  staticData: { manifest: broadcastsManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(broadcastsManifest)(toGateContext(location, params));
  },
  validateSearch: validateBroadcastsSearch,
  component: BroadcastsPage,
  errorComponent: RouteErrorBoundary,
});

const broadcastCreateRoute = createRoute({
  getParentRoute: () => organizationBroadcastsRoute,
  path: 'create',
  head: manifestHead(broadcastCreateManifest),
  staticData: { manifest: broadcastCreateManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(broadcastCreateManifest)(toGateContext(location, params));
  },
  validateSearch: validateBroadcastsSearch,
  component: BroadcastCreatePage,
  errorComponent: RouteErrorBoundary,
});

const broadcastRoute = createRoute({
  getParentRoute: () => organizationBroadcastsRoute,
  path: '$broadcastId',
  head: manifestHead(broadcastManifest),
  staticData: { manifest: broadcastManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(broadcastManifest)(toGateContext(location, params));
  },
  validateSearch: validateBroadcastsSearch,
  component: BroadcastPage,
  errorComponent: RouteErrorBoundary,
});

const broadcastEditRoute = createRoute({
  getParentRoute: () => broadcastRoute,
  path: 'edit',
  head: manifestHead(broadcastEditManifest),
  staticData: { manifest: broadcastEditManifest },
  beforeLoad: async ({ params, preload, location }) => {
    if (preload) return;
    requireOrgStatus({ params });
    await gatewayFromManifest(broadcastEditManifest)(toGateContext(location, params));
  },
  validateSearch: validateBroadcastsSearch,
  component: BroadcastEditPage,
  errorComponent: RouteErrorBoundary,
});

// Settings is no longer a route space: the global SettingsModal (mounted on
// the root route) is driven by the URL hash — #settings/<scope>/<section> —
// so it overlays any page without unmounting it. See
// shared/components/SettingsModal/ and routing-and-tenancy.md §7.

// ── 404 ──
/** The short links of older emails: loaded only for a path no route has, off the entry chunk. */
const loadShortLinks = onceAsync(() => import('@/shared/tenancy/short-links.ts'));

// A path no route has. Emails sent before magnozy-be's links named the team hold short
// ones (`/inbox/<id>`, `/billing`, … — bug 30): each opens its page in the current
// workspace, after signing in. Every other path is the 404.
const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$',
  beforeLoad: async ({ location, preload }) => {
    if (preload) return;
    const { resolveShortLink, shortLinkTarget } = await loadShortLinks();
    const target = shortLinkTarget(location.pathname);
    if (!target) return;
    await requireAuth(location.href);
    throw redirect({ ...(await resolveShortLink(target, location)), replace: true });
  },
  head: () => ({
    meta: [
      {
        title: composePageTitle(
          i18n.t(ERRORS_KEYS.route.pageNotFound, { ns: ERRORS_NS }),
        ),
      },
    ],
  }),
  component: NotFoundPage,
  errorComponent: RouteErrorBoundary,
});

// ── Tree ──
const routeTree = rootRoute.addChildren([
  indexRoute,
  authShellRoute.addChildren([loginRoute, twoFactorRoute]),
  publicShellRoute.addChildren([callbackRoute]),
  onboardingRoute,
  callbackErrorRoute,
  inviteRoute,
  legacyMfaRoute,
  legacyAcceptInviteRoute,
  legacyOrganizationPickerRoute,
  unauthorizedRoute,
  workspacesRoute,
  organizationShellRoute.addChildren([
    organizationIndexRoute,
    organizationPausedRoute,
    organizationForbiddenRoute,
    organizationAutomationsRoute.addChildren([
      automationCreateRoute,
      automationIdRoute.addChildren([automationIdIndexRoute, automationEditRoute]),
    ]),
    organizationConnectRoute,
    organizationInboxRoute.addChildren([inboxConversationRoute]),
    organizationAudienceRoute.addChildren([audienceContactRoute]),
    organizationBroadcastsRoute.addChildren([
      broadcastCreateRoute,
      broadcastRoute.addChildren([broadcastEditRoute]),
    ]),
    legacyOrganizationSuspendedRoute,
    legacyOrganizationDashboardRoute,
    organizationNotFoundRoute,
  ]),
  notFoundRoute,
]);

/**
 * When the router shows its pending component, and for how long — two policies,
 * because "is anything on screen yet?" has two answers.
 *
 * **BOOT** — until the first navigation resolves. Nothing is on screen to keep:
 * the HTML splash is up, and the pending component (`FullPageSpinner`) renders
 * nothing of its own but HOLDS that splash. So it mounts at once (`pendingMs: 0`)
 * on EVERY cold URL — `/`, a bookmarked page, an emailed invite link — which
 * is what makes the boot one continuous screen instead of a splash that fades to
 * a blank page while a guard awaits the network (X-6). It used to be opted into
 * by four routes; a cold visit can land on any of them.
 *
 * It is also not held for a minimum time. The router's built-in
 * `defaultPendingMinMs` is **500ms**, counted from the moment the fallback
 * renders. It exists so a spinner cannot flash — but on boot the "spinner" is the
 * splash the user is already looking at, so there is nothing to flash, and the
 * rule simply parked every cold load for half a second: a guest's `/auth/refresh`
 * was answered at ~130ms and the login screen's own chunks were not even
 * requested until ~650ms.
 *
 * **IN-APP** — from then on. There IS a current screen, so keep it for up to 3s
 * while guards run (the `RouteProgressBar` reports the work); if the full-page
 * spinner does have to appear, the 500ms minimum is right — it now would flash.
 * This also covers the hop after sign-in: `/login` → `/` used to swap the form
 * for a spinner immediately and then hold it for the same half second.
 */
export const BOOT_PENDING_POLICY = {
  defaultPendingMs: 0,
  defaultPendingMinMs: 0,
} as const;

/** After the first navigation resolves: keep the current screen; a spinner may not flash. */
export const IN_APP_PENDING_POLICY = {
  defaultPendingMs: 3000,
  defaultPendingMinMs: 500,
} as const;

/** Build the app router under the boot policy; it settles itself after first load. */
export function createAppRouter() {
  const appRouter = createRouter({
    routeTree,
    // Preload the destination island's chunk (and pure loaders) on hover/touch.
    defaultPreload: 'intent',
    // Preloaded guard results are immediately stale: beforeLoad re-runs on the
    // real navigation, so the side-effectful guard chain (org context sync,
    // permission refetch) is never satisfied by a hover.
    defaultPreloadStaleTime: 0,
    ...BOOT_PENDING_POLICY,
    defaultPendingComponent: () => <FullPageSpinner />,
  });

  // `onResolved` fires only for the navigation that actually commits — a `/` →
  // `/login` redirect is one boot, not two — so the policy flips exactly when
  // the first real screen is up.
  const unsubscribe = appRouter.subscribe('onResolved', () => {
    unsubscribe();
    appRouter.update({ ...appRouter.options, ...IN_APP_PENDING_POLICY });
  });

  return appRouter;
}

/** The app's one router — boots under {@link BOOT_PENDING_POLICY}, then settles itself. */
export const router = createAppRouter();

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
  interface StaticDataRouteOption {
    /**
     * The island's manifest, on manifest-backed routes — how shared code (the
     * app nav, ⌘K) reads route metadata without importing pages.
     */
    manifest?: PageManifest;
    /**
     * A URL-driven dialog route (D24): it renders nothing of its own — the
     * page under it opens the drawer — so `PageTransition` holds that page
     * still while the dialog opens, switches and closes.
     */
    dialog?: true;
    /**
     * A layout whose children are one room (tabs of one record): a move between them is no
     * page change — `PageTransition` keeps what stays on screen still and rises only the part
     * that changed.
     */
    room?: true;
  }
}
