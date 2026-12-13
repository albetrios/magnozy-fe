import { expect, type Page, test } from '@playwright/test';

import { hideDevtools } from '@/tests/utils/e2e-app.ts';
import { establishSessionInPage, navigateInApp } from '@/tests/utils/e2e-auth.ts';
import { probeLiveDeployment } from '@/tests/utils/e2e-deployment-mode.ts';
import { gotoApp } from '@/tests/utils/e2e-hybrid.ts';
import { createSessionViaEmailCode, uniqueE2eEmail } from '@/tests/utils/e2e-session.ts';
import { createTeamOrganization } from '@/tests/utils/e2e-tenancy.ts';

/**
 * Launch-design helpers (iteration launch-2026-12-12-ntwn): the organization's home is
 * Automations (D69 retired the Dashboard), so a new organization opens there.
 */

/**
 * An organization's section by its path segment: the page root test id it renders, and the
 * heading of the state a new organization settles in — no Instagram account connected yet.
 */
export const LAUNCH_SECTIONS = {
  automations: {
    testId: 'automations-page',
    settled: 'This workspace is still being set up',
  },
  broadcasts: { testId: 'broadcasts-page', settled: 'Connect Instagram first' },
  audience: { testId: 'audience-page', settled: 'Connect Instagram first' },
} as const;

/** A section of the launch organization shell. */
export type LaunchSection = keyof typeof LAUNCH_SECTIONS;

/**
 * The launch sign-in screen is up: its form, the email panel and — the a11y guard — the field
 * by its visible label, "Email address".
 */
export async function expectSignInReady(page: Page): Promise<void> {
  await expect(page.getByTestId('login-page')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('auth-form')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('auth-email-panel')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByLabel('Email address', { exact: true })).toBeVisible();
}

/**
 * A brand-new user, signed in through the API and handed to the page, standing on the
 * onboarding wizard's first step (read as not yet onboarded: {@link readUserAsNeedingOnboarding}).
 */
export async function signUpAndOpenOnboarding(
  page: Page,
  options: { firstName: string },
): Promise<void> {
  await hideDevtools(page);
  await gotoApp(page, '/login');
  await expectSignInReady(page);
  const { accessToken } = await createSessionViaEmailCode(
    page.request,
    uniqueE2eEmail('e2e-visual'),
  );
  await readUserAsNeedingOnboarding(page, options);
  await establishSessionInPage(page, accessToken);
  await navigateInApp(page, '/onboarding');
  await expect(page.getByTestId('onboarding-page')).toBeVisible({ timeout: 15_000 });
}

/**
 * A brand-new user who owns a brand-new team organization, signed in: the page holds the
 * organization-scoped session but has not entered the organization yet. `name` names the
 * organization — a screenshot needs the same name every run. Skips when the live meepzo-be has
 * team organizations off.
 */
export async function signInAsNewOrganizationOwner(
  page: Page,
  options: { name: string },
): Promise<{ slug: string; email: string }> {
  await hideDevtools(page);
  await gotoApp(page, '/login');
  await expectSignInReady(page);

  const { accessToken, email } = await createSessionViaEmailCode(page.request);
  const { flags } = await probeLiveDeployment(page.request, accessToken);
  test.skip(
    !flags.teamOrganizations,
    'team organizations are off on this meepzo-be (TEAM_ORGANIZATION_ENABLED=false)',
  );
  const { createStatus, org, teamToken } = await createTeamOrganization(
    page.request,
    accessToken,
    { name: options.name },
  );
  const slug = org?.slug ?? '';
  expect(slug, `the organization was not created (${createStatus})`).not.toBe('');

  await establishSessionInPage(page, teamToken);
  return { slug, email };
}

/**
 * {@link signInAsNewOrganizationOwner}, then into the organization: its home, the Automations
 * list, loaded.
 */
export async function openNewOrganizationOnAutomations(
  page: Page,
  options: { name: string },
): Promise<{ slug: string; email: string }> {
  const owner = await signInAsNewOrganizationOwner(page, options);
  await navigateInApp(page, `/organization/${owner.slug}`);
  await expectSectionReady(page, 'automations');
  return owner;
}

/**
 * The section is on screen at its URL and has settled in a new organization's state (no
 * account connected). The local meepzo-be is shared by every run on the machine and caps
 * requests per IP, so a list can come back as its error state ("Try again"): that is pressed
 * until the list loads — the shot is of the settled screen, never of a transient refusal.
 */
export async function expectSectionReady(
  page: Page,
  section: LaunchSection,
): Promise<void> {
  // A predicate, not a RegExp built from `section`: the path is /organization/<slug>/<section>.
  await expect(page).toHaveURL(
    (url) => {
      const [first, , third, ...rest] = url.pathname.split('/').filter(Boolean);
      return first === 'organization' && third === section && rest.length === 0;
    },
    { timeout: 15_000 },
  );
  const { testId, settled } = LAUNCH_SECTIONS[section];
  const root = page.getByTestId(testId);
  await expect(root).toBeVisible({ timeout: 15_000 });
  await expect(async () => {
    const retry = root.getByRole('button', { name: 'Try again' });
    if (await retry.isVisible()) await retry.click();
    await expect(root.getByText(settled, { exact: true })).toBeVisible({
      timeout: 3_000,
    });
  }).toPass({ timeout: 30_000 });
  await expect(root.locator('[data-slot="skeleton"]')).toHaveCount(0, {
    timeout: 15_000,
  });
}

/** Calls `visit` on every object in a parsed JSON body, depth first. */
function eachObject(
  value: unknown,
  visit: (record: Record<string, unknown>) => void,
): void {
  if (Array.isArray(value)) {
    for (const item of value) eachObject(item, visit);
    return;
  }
  if (value === null || typeof value !== 'object') return;
  const record = value as Record<string, unknown>;
  visit(record);
  for (const child of Object.values(record)) eachObject(child, visit);
}

/** Rewrites every JSON answer from meepzo-be through `visit` on its way into the page. */
async function rewriteApiAnswers(
  page: Page,
  visit: (record: Record<string, unknown>) => void,
): Promise<void> {
  await page.route('**/api/v1/**', async (route) => {
    try {
      const response = await route.fetch();
      const type = response.headers()['content-type'] ?? '';
      if (!type.includes('application/json')) {
        await route.fulfill({ response });
        return;
      }
      const body: unknown = await response.json();
      eachObject(body, visit);
      await route.fulfill({ response, json: body });
    } catch (error) {
      // A request still in flight when the test finishes (or the page navigates away) has its
      // response disposed under it: nothing is waiting for that answer any more.
      if (page.isClosed() || /disposed|closed/i.test(String(error))) return;
      throw error;
    }
  });
}

/**
 * Makes every team organization read as paused (SUSPENDED) to the app: every API answer that
 * names one is rewritten on its way in. meepzo-be has no local way to lapse a subscription, and
 * the paused screen is the app's own rendering of that status — so the shot needs only the
 * status, not a real lapse. Call it before the session reaches the page
 * ({@link signInAsNewOrganizationOwner}), so the app never holds the organization as active.
 */
export async function readTeamOrganizationsAsPaused(page: Page): Promise<void> {
  await rewriteApiAnswers(page, (record) => {
    if (record.type === 'TEAM' && record.status === 'ACTIVE') record.status = 'SUSPENDED';
  });
}

/**
 * Makes the signed-in user read as not yet onboarded (`onboarding_completed: false` in
 * me/context), so `/onboarding` shows the wizard: an account meepzo-be makes through the
 * email-code API arrives already onboarded. The wizard greets the user by first name, else by
 * their (per-run) address, so the user also reads as `firstName` — a screenshot needs the same
 * greeting, and the same line wrap, every run. Call it before the session reaches the page.
 */
export async function readUserAsNeedingOnboarding(
  page: Page,
  options: { firstName: string },
): Promise<void> {
  await rewriteApiAnswers(page, (record) => {
    // The user wire: the only object that carries both an email and the MFA flag.
    if ('is_mfa_enabled' in record && 'email' in record) {
      record.onboarding_completed = false;
      record.first_name = options.firstName;
      record.last_name = null;
    }
  });
}
