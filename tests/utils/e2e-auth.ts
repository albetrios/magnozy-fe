import { expect, type Page, type Response, test } from '@playwright/test';

import { PRODUCT_NAMESPACE } from '@/lib/product-identity.ts';
import { withApiRetry } from '@/tests/utils/e2e-api-retry.ts';
import { installE2eCaptchaHeadersOnAuthApi } from '@/tests/utils/e2e-captcha.ts';
import { probeLiveDeployment } from '@/tests/utils/e2e-deployment-mode.ts';
import { e2eOrganizationName, uniqueE2eEmail } from '@/tests/utils/e2e-faker.ts';
import {
  byTestId,
  clickTestId,
  expectLoginFormReady,
  fillEmailVerificationCode,
  fillTestId,
  gotoApp,
} from '@/tests/utils/e2e-hybrid.ts';
import {
  createSessionViaEmailCode,
  e2eAuthHeaders,
  echoedVerificationCode,
  pollVerificationCodeFromMailOutbox,
  requireDatabaseUrl,
} from '@/tests/utils/e2e-session.ts';
import { createTeamOrganization } from '@/tests/utils/e2e-tenancy.ts';

type MeepzoFeRouter = {
  navigate: (opts: { to: string }) => Promise<void> | void;
};

type MeepzoFeEstablishSession = (accessToken: string) => Promise<void>;

declare global {
  var __meepzoFeRouter: MeepzoFeRouter | undefined;
  var __meepzoFeEstablishSession: MeepzoFeEstablishSession | undefined;
  /** Set by {@link asTheSessionsOnlyRefresher} while it holds the page's refresh lock. */
  var __playwrightReleaseRefreshLock: (() => void) | undefined;
}

/**
 * Client-side navigation without a full reload — avoids racing `silentRefresh()`
 * against synchronous `requireAuth` on cold `page.goto`. Requires the dev-only
 * hook in `src/main.tsx`.
 */
export async function navigateInApp(page: Page, path: string): Promise<void> {
  await page.evaluate(async (to) => {
    const r = globalThis.__meepzoFeRouter;
    if (!r) throw new Error('__meepzoFeRouter is not exposed (dev-only)');
    await r.navigate({ to });
  }, path);
}

/** Pages whose test is about the cookie card itself: no sign-in helper answers it there. */
const pagesThatKeepTheConsentCard = new WeakSet<Page>();
/** Pages a sign-in helper has already set to answer the cookie card. */
const pagesThatAnswerTheConsentCard = new WeakSet<Page>();

/**
 * Leaves the cookie card to the test — call it before signing in, in a spec that asserts on the
 * card a signed-in user sees (`consent-card.e2e.test.ts`).
 */
export function keepConsentCardForTheTest(page: Page): void {
  pagesThatKeepTheConsentCard.add(page);
}

/**
 * Answers the cookie card "Reject all" whenever it stands over something the test acts on.
 *
 * The shared storage state pre-answers the card signed out, and an answer stands only for the
 * user who gave it (`useConsentStore`, F-4) — so the card asks again once a test signs in, and the
 * user is new every run, so no seeded cookie can name them. Answering through the card itself
 * does what a person does: the cookie then carries this user's `decidedBy`, and the card stays
 * closed for the rest of the test.
 */
async function answerConsentCardWhenItBlocks(page: Page): Promise<void> {
  if (pagesThatKeepTheConsentCard.has(page) || pagesThatAnswerTheConsentCard.has(page))
    return;
  pagesThatAnswerTheConsentCard.add(page);
  await page.addLocatorHandler(page.getByTestId('consent-banner'), async () => {
    await byTestId(page, 'consent-reject').click();
  });
}

/**
 * Hands the page a session's access token through the dev-only
 * `__meepzoFeEstablishSession` hook (`src/main.tsx`): the app holds it in
 * memory, hydrates `me/context` with it and schedules its own refresh, as a
 * sign-in does.
 */
export async function establishSessionInPage(
  page: Page,
  accessToken: string,
): Promise<void> {
  await answerConsentCardWhenItBlocks(page);
  await page.waitForFunction(() => globalThis.__meepzoFeEstablishSession != null, null, {
    timeout: 10_000,
  });
  await page.evaluate(async (token) => {
    const establish = globalThis.__meepzoFeEstablishSession;
    if (!establish)
      throw new Error('__meepzoFeEstablishSession is not exposed (dev-only)');
    await establish(token);
  }, accessToken);
}

/**
 * Creates a session via meepzo-be email send-code + login (proxied through the Vite dev server).
 * Returns the email used. Requires meepzo-be on :3000 and DATABASE_URL for code retrieval.
 */
export async function authenticateViaEmailCode(
  page: Page,
): Promise<{ email: string; accessToken: string }> {
  // Finish anonymous bootstrap before the login request sets a refresh cookie.
  await gotoApp(page, '/login');
  await expectLoginFormReady(page);
  const email = uniqueE2eEmail('e2e');
  const send = await withApiRetry(() =>
    page.request.post('/api/v1/auth/email/send-code', {
      data: { email },
      headers: e2eAuthHeaders(),
    }),
  );
  expect(
    send.ok(),
    `send-code failed: ${send.status()} ${await send.text()}`,
  ).toBeTruthy();

  const code =
    (await echoedVerificationCode(send)) ??
    (await pollVerificationCodeFromMailOutbox(email));

  const login = await withApiRetry(() =>
    page.request.post('/api/v1/auth/email/login', {
      data: { email, code },
      headers: e2eAuthHeaders(),
    }),
  );
  expect(
    login.ok(),
    `email/login failed: ${login.status()} ${await login.text()}`,
  ).toBeTruthy();

  const body = (await login.json()) as { data: { access_token: string } };
  await establishSessionInPage(page, body.data.access_token);

  return { email, accessToken: body.data.access_token };
}

/**
 * Where a signed-in session lands: the workspace picker (`/workspaces`), or a page inside an
 * organization. An organization's home (`/organization/<slug>`) is never a landing on its own — it
 * redirects on to Automations (D69).
 */
const LANDED_URL = /\/workspaces(?:[?#]|$)|\/organization\/[^/?#]+\/[^/?#]+(?:[/?#]|$)/;

/**
 * How a sign-up names its workspace in the wizard: `workspaceName` as given, else
 * "{firstName}'s workspace" (the card's own default shape — for a screen whose layout follows
 * the name's length), else a random organization name.
 */
export interface OnboardingProfile {
  firstName?: string;
  workspaceName?: string;
  /**
   * The person joined a workspace by invitation: Your workspace shows that one, with no rename
   * (it is not theirs to name), and Continue only activates it.
   */
  joined?: boolean;
}

function onboardingWorkspaceName(profile: OnboardingProfile): string {
  if (profile.workspaceName) return profile.workspaceName;
  if (profile.firstName) return `${profile.firstName}'s workspace`;
  // The card caps a workspace name at 40 characters.
  return e2eOrganizationName().slice(0, 40).trim();
}

/**
 * Walks the onboarding card (L18) through to the workspace: Connect Instagram is skipped (no
 * Meta account in E2E), Your workspace creates the workspace (renamed first when a name is
 * given), a goal is picked, and "Skip for now" on the First automation step stamps onboarding
 * complete and lands on the new workspace's Automations.
 */
export async function completeOnboardingWizard(
  page: Page,
  profile: OnboardingProfile = {},
): Promise<{ slug: string; name: string }> {
  await expect(page.getByTestId('onboarding-page')).toBeVisible({ timeout: 15000 });

  // Step 1 — Connect Instagram: Skip (the card's header action).
  await expect(byTestId(page, 'onboarding-connect-cta')).toBeVisible({ timeout: 15000 });
  await clickTestId(page, 'onboarding-skip');

  // Step 2 — Your workspace: rename it with the pencil, then Continue creates it. A joined
  // workspace is shown as it is: no rename.
  let workspaceName = onboardingWorkspaceName(profile);
  if (profile.joined) {
    await expect(byTestId(page, 'onboarding-continue')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('onboarding-workspace-rename')).toHaveCount(0);
    workspaceName = (
      await page.getByRole('heading', { level: 1 }).locator('mark').innerText()
    ).trim();
  } else {
    await clickTestId(page, 'onboarding-workspace-rename');
    await fillTestId(page, 'onboarding-workspace-input', workspaceName);
    await clickTestId(page, 'onboarding-workspace-save');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(workspaceName);
  }
  await clickTestId(page, 'onboarding-continue');

  // Step 3 — Goal: a radio group; Continue moves on once one is checked.
  const goal = byTestId(page, 'onboarding-goal-comments');
  await expect(goal).toBeVisible({ timeout: 15000 });
  await goal.click();
  await expect(goal).toHaveAttribute('aria-checked', 'true');
  await clickTestId(page, 'onboarding-continue');

  // Step 4 — First automation: Skip for now creates nothing and lands. The landing starts
  // the coach-mark tour over the shell: Skip tour ends it (for good) before the test goes on.
  await clickTestId(page, 'onboarding-skip-final');
  await expect(page).toHaveURL(/\/organization\/[^/?#]+\/automations(?:[?#]|$)/, {
    timeout: 20000,
  });
  await expect(page.getByTestId('coach-mark')).toBeVisible({ timeout: 15000 });
  await clickTestId(page, 'coach-mark-skip');
  await expect(page.getByTestId('coach-mark')).toHaveCount(0);
  const slug = /^\/organization\/([^/]+)\//.exec(new URL(page.url()).pathname)?.[1] ?? '';
  return { slug, name: workspaceName };
}

/**
 * Presses Continue on the sign-in form and returns the send-code answer. meepzo-be sends one
 * code a minute per address (429 `code_resend_too_soon`); the form says so ("A code was just
 * sent…") and stays on the email step. A sign-in that follows another for the same address
 * (a returning user, a step-up) waits that minute out and presses Continue again, as a person
 * would.
 */
export async function requestSignInCode(page: Page): Promise<Response> {
  const press = async () => {
    const sent = page.waitForResponse(
      (response) =>
        response.url().includes('/auth/email/send-code') &&
        response.request().method() === 'POST',
    );
    await clickTestId(page, 'auth-email-submit');
    return sent;
  };
  const first = await press();
  if (first.status() !== 429) return first;
  const body = (await first.json()) as {
    error?: { reason?: string; retry_after_seconds?: number };
  };
  expect(body.error?.reason, 'a 429 other than the resend cooldown').toBe(
    'code_resend_too_soon',
  );
  await expect(page.getByTestId('auth-email-error-banner')).toContainText(
    /a code was just sent/i,
  );
  await page.waitForTimeout(((body.error?.retry_after_seconds ?? 60) + 1) * 1000);
  const second = await press();
  expect(second.status(), 'send-code after the cooldown').toBe(200);
  return second;
}

/**
 * Signs in through the unified `/login` email-code UI and lands on onboarding, the
 * organization picker or a page inside an organization. Requires meepzo-be on :3000 (Vite proxies
 * `/api` in dev) and DATABASE_URL for code retrieval.
 */
export async function loginViaEmailCodeUI(
  page: Page,
  email = uniqueE2eEmail('e2e-ui'),
): Promise<{ email: string }> {
  requireDatabaseUrl();
  await answerConsentCardWhenItBlocks(page);
  await gotoApp(page, '/login');
  await installE2eCaptchaHeadersOnAuthApi(page);
  await fillTestId(page, 'auth-email', email);
  // The form's own send-code answer carries the code where meepzo-be echoes it; the
  // outbox is the fallback (the mail worker scrubs a row's HTML once it is sent).
  const sent = await requestSignInCode(page);
  await expect(page.getByTestId('auth-email-verify-panel')).toBeVisible({
    timeout: 10000,
  });

  const code =
    (await echoedVerificationCode(sent)) ??
    (await pollVerificationCodeFromMailOutbox(email));
  await watchForEmailStepReappearing(page);
  await fillEmailVerificationCode(page, code);

  await expect(page).toHaveURL(new RegExp(`/onboarding|${LANDED_URL.source}`), {
    timeout: 20000,
  });
  await expectEmailStepNeverReappeared(page);

  return { email };
}

/**
 * Starts watching for the email step coming back, covering the window between
 * submitting a valid code and landing on the destination.
 *
 * A plain `expect(...).not.toBeVisible()` afterwards cannot catch this: the
 * regression was a remount that rewound the form to step one for exactly as
 * long as the destination took to load (LOGIN-7), so by the time the URL
 * assertion resolves the evidence is gone. An observer armed beforehand sees it
 * even if it lasts a single frame. The verdict is parked on `<html>`, which the
 * observer does not watch, so recording it cannot retrigger the observer.
 */
async function watchForEmailStepReappearing(page: Page): Promise<void> {
  await page.evaluate(() => {
    document.documentElement.dataset.e2eAuthEmailStepReappeared = 'false';
    new MutationObserver(() => {
      if (document.querySelector('[data-testid="auth-email"]')) {
        document.documentElement.dataset.e2eAuthEmailStepReappeared = 'true';
      }
    }).observe(document.body, { childList: true, subtree: true });
  });
}

/** Asserts the sign-in screen only ever moved forward. Pairs with the watch above. */
async function expectEmailStepNeverReappeared(page: Page): Promise<void> {
  const reappeared = await page.evaluate(
    () => document.documentElement.dataset.e2eAuthEmailStepReappeared === 'true',
  );
  expect(
    reappeared,
    'the email step reappeared after a valid code — the sign-in screen went backwards (LOGIN-7)',
  ).toBe(false);
}

/**
 * Email-code sign-in, then onboarding when needed, ending inside an organization on its
 * Automations home (D69). Uses API send-code/login (refresh cookie) then SPA
 * hydrate — reliable across browsers. For explicit `/login` UI coverage see
 * `loginViaEmailCodeUI` and auth.e2e tests.
 */
export async function registerNewUserAndGoToDashboard(
  page: Page,
  profile: OnboardingProfile = {},
): Promise<void> {
  await authenticateViaEmailCodeAndLand(page, profile);
}

/**
 * API email-code session, then client navigation to `/` (refresh cookie hydrates the SPA),
 * ending inside an organization on its Automations home (D69). A new user walks the onboarding
 * card first, which creates their workspace and lands them in it; a user who lands on the
 * workspace picker instead (no team workspace of their own yet) gets one created through the
 * API and opened.
 */
export async function authenticateViaEmailCodeAndLand(
  page: Page,
  profile: OnboardingProfile = {},
): Promise<{ email: string }> {
  const { email } = await authenticateViaEmailCode(page);
  // Client-side nav keeps the in-memory access token; a full reload would require the refresh cookie.
  await navigateInApp(page, '/');
  await expect(page).toHaveURL(new RegExp(`/onboarding|${LANDED_URL.source}`), {
    timeout: 15000,
  });
  if (page.url().includes('/onboarding')) {
    await completeOnboardingWizard(page, profile);
  }
  if (new URL(page.url()).pathname === '/workspaces') {
    await createTeamOrgAndOpenHome(page);
  }
  await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });
  return { email };
}

/**
 * The Web Lock the app's tabs take around every `/auth/refresh` —
 * `refreshAccessToken()` in `src/shared/auth/service.ts`, whose unit test pins
 * the name (CLAUDE.md, "One refresh path").
 */
const AUTH_REFRESH_LOCK = `${PRODUCT_NAMESPACE}-auth:refresh`;

/**
 * Runs `work` holding the page's own refresh lock, the way a second tab of the
 * app would.
 *
 * `page.request` shares the page's session, and meepzo-be keeps ONE live access
 * token per session: a refresh retires the token before it. So a refresh from
 * here retires the page's token, the page's next call answers 401, and the page
 * refreshes in turn — which retired THIS token whenever it landed between the
 * helper's refresh and its writes: "team organization not created (401)", about
 * one sign-up in ten. Holding the lock parks the page's recovery refresh until
 * `work` is done, so the two clients take turns instead of interleaving.
 */
async function asTheSessionsOnlyRefresher<T>(
  page: Page,
  work: () => Promise<T>,
): Promise<T> {
  await page.evaluate(
    (name) =>
      new Promise<void>((held) => {
        void navigator.locks.request(
          name,
          () =>
            new Promise<void>((release) => {
              globalThis.__playwrightReleaseRefreshLock = release;
              held();
            }),
        );
      }),
    AUTH_REFRESH_LOCK,
  );
  try {
    return await work();
  } finally {
    await page
      .evaluate(() => {
        globalThis.__playwrightReleaseRefreshLock?.();
        globalThis.__playwrightReleaseRefreshLock = undefined;
      })
      // A full navigation since the acquire unloaded the document, and its lock with it.
      .catch(() => undefined);
  }
}

/**
 * Creates a team organization the signed-in user owns, through the API — the
 * organization shell has no create-organization switcher (personal workspaces are out
 * of scope, D44). A cookie-authenticated refresh mints the token, sent with the
 * app's own origin as the app sends it, while the helper holds the app's refresh
 * lock ({@link asTheSessionsOnlyRefresher}); the session stays in the workspace
 * it was in, and so does the page. Skips the test when the live meepzo-be has
 * team organizations turned off.
 */
export async function createTeamOrgViaApi(
  page: Page,
  opts?: { name?: string; slug?: string },
): Promise<{ slug: string; name: string }> {
  return asTheSessionsOnlyRefresher(page, async () => {
    const refresh = await withApiRetry(() =>
      page.request.post('/api/v1/auth/refresh', {
        headers: { origin: new URL(page.url()).origin },
      }),
    );
    expect(refresh.ok(), `refresh failed: ${refresh.status()}`).toBeTruthy();
    const { data } = (await refresh.json()) as { data: { access_token: string } };

    const { flags } = await probeLiveDeployment(page.request, data.access_token);
    test.skip(
      !flags.teamOrganizations,
      'team organizations are off on this meepzo-be (TEAM_ORGANIZATION_ENABLED=false)',
    );

    const { createStatus, org } = await createTeamOrganization(
      page.request,
      data.access_token,
      { ...opts, switchInto: false },
    );
    expect(org?.slug, `team organization not created (${createStatus})`).toBeTruthy();

    // The refresh above retired the page's token. Hand the page the live one
    // while the lock is still held, so the page never refreshes to recover: a
    // second rotation on every create, against meepzo-be's cap of 30 refreshes
    // a minute per IP. Nothing switched, so the page keeps its workspace.
    await establishSessionInPage(page, data.access_token);
    return { slug: org?.slug ?? '', name: org?.name ?? '' };
  });
}

/**
 * {@link createTeamOrgViaApi}, then opens the new organization in the app — its home, which
 * lands on Automations (D69). The navigation is client-side, so the in-memory session carries
 * over (a reload would need the refresh cookie). Returns once Automations is up in the new
 * organization: the guard's switch into it has landed, and a menu opened now is not torn
 * down mid-click.
 */
export async function createTeamOrgAndOpenHome(
  page: Page,
  opts?: { name?: string; slug?: string },
): Promise<{ slug: string; name: string }> {
  const { slug, name } = await createTeamOrgViaApi(page, opts);
  await navigateInApp(page, `/organization/${slug}`);
  // A URL predicate, not a RegExp built from the slug (semgrep detect-non-literal-regexp).
  await expect(page).toHaveURL(
    (url) => url.pathname === `/organization/${slug}/automations`,
    { timeout: 15000 },
  );
  await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });
  return { slug, name };
}

/**
 * Opens the identity menu (top left) — where the launch shell keeps the workspace switch:
 * the current workspace, its Instagram accounts, then the other workspaces and invitations.
 * A popover from `md`, the "Where you're working" sheet on a phone; both carry
 * `identity-menu`.
 */
export async function openOrganizationSwitcher(page: Page): Promise<void> {
  await clickTestId(page, 'identity-button');
  await expect(byTestId(page, 'identity-menu')).toBeVisible({ timeout: 15000 });
}

/** Selects a workspace in the identity menu by slug (`personal` for the personal org). */
export async function selectOrganizationInSwitcher(
  page: Page,
  slug: string,
): Promise<void> {
  await openOrganizationSwitcher(page);
  // Busy (disabled) while another switch is in flight.
  await expect(byTestId(page, `identity-workspace-${slug}`)).toBeEnabled({
    timeout: 15000,
  });
  await clickTestId(page, `identity-workspace-${slug}`);
}

export { createSessionViaEmailCode, expectLoginFormReady, uniqueE2eEmail };
