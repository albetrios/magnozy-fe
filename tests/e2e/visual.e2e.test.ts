import { expect, type Locator, type Page, test } from '@playwright/test';

import { APP_VIEWPORTS } from '@/tests/utils/e2e-app.ts';
import { navigateInApp } from '@/tests/utils/e2e-auth.ts';
import {
  DARK_HTML_CLASS,
  gotoApp,
  openSettingsHash,
  seedDarkMode,
} from '@/tests/utils/e2e-hybrid.ts';
import {
  expectSectionReady,
  expectSignInReady,
  type LaunchSection,
  openNewOrganizationOnAutomations,
  readTeamOrganizationsAsPaused,
  signInAsNewOrganizationOwner,
  signUpAndOpenOnboarding,
} from '@/tests/utils/e2e-launch-screens.ts';
import { verifyDatabaseConnection } from '@/tests/utils/e2e-session.ts';

/**
 * The launch screens (iteration launch-2026-12-12-ntwn) in light and dark: the public and
 * status screens, the onboarding card, the workspace picker, and the organization shell on its
 * home (Automations, D69 — the Dashboard is retired) with its sections and the Settings sheet.
 */

/**
 * The instant the page clock reads. Noon-ish UTC is 5 Oct everywhere from UTC−9 to UTC+13,
 * and it is in the past, so a session minted now never reads as expired.
 */
const FIXED_NOW = new Date('2026-10-05T10:00:00Z');

/**
 * Hidden in every shot: toasts (a sign-up's "Welcome! Your workspace is ready."
 * is still up when the shot is taken) and the dev-only query devtools button
 * (`VITE_DEVTOOLS`, a server setting, not the product).
 */
const HIDE_TRANSIENT =
  '[data-sonner-toaster], .tsqd-parent-container { display: none !important; }';

/** One organization name every run: the shell's header and the picker show it. */
const ORGANIZATION_NAME = 'Riya Studio';

/** Both color schemes: every screen is pinned in each. */
const SCHEMES = ['light', 'dark'] as const;
type Scheme = (typeof SCHEMES)[number];

/** Diff budgets (fe-visual-regression): static screens, and pages that carry data. */
const STATIC_BUDGET = 0.02;
const DATA_BUDGET = 0.03;

/**
 * Pins the page clock to {@link FIXED_NOW}. Date only: timers keep running, so boot, refresh
 * and toasts behave as live. The sign-in screen's tour paints the viewer's clock and day, and
 * the organization's lists read their relative times from it.
 */
async function pinTheTourClock(page: Page): Promise<void> {
  await page.clock.setFixedTime(FIXED_NOW);
}

/**
 * The settled screen: the boot splash (index.html's `#app-splash`) gone — a
 * cold load renders the route under the splash first, so a 404 is "visible"
 * while the splash still covers it — and the transient layers hidden.
 */
async function settled(page: Page): Promise<void> {
  await expect(page.locator('#app-splash')).toHaveCount(0, { timeout: 30_000 });
  await page.addStyleTag({ content: HIDE_TRANSIENT });
}

/** Seeds the scheme before the app boots (a dark shot), so the first frame already paints it. */
async function seedScheme(page: Page, scheme: Scheme): Promise<void> {
  if (scheme === 'dark') await seedDarkMode(page);
}

/** Asserts `<html>` carries the scheme the shot is named for. */
async function expectScheme(page: Page, scheme: Scheme): Promise<void> {
  const html = page.locator('html');
  if (scheme === 'dark') await expect(html).toHaveClass(DARK_HTML_CLASS);
  else await expect(html).not.toHaveClass(DARK_HTML_CLASS);
}

/**
 * The per-run regions of a signed-in shot: the avatar and its initials (a new user every run),
 * and any rendered time (`<time>`) — none should be visible on an empty organization, but a
 * stray one must never fail the lane.
 */
function signedInMask(page: Page): Locator[] {
  return [page.getByTestId('user-menu-trigger'), page.locator('time')];
}

/** The full-page screenshot assertion every test ends with. */
async function shoot(
  page: Page,
  name: string,
  options: { budget?: number; mask?: Locator[] } = {},
): Promise<void> {
  await expect(page).toHaveScreenshot(name, {
    fullPage: true,
    maxDiffPixelRatio: options.budget ?? STATIC_BUDGET,
    animations: 'disabled',
    mask: options.mask ?? [],
  });
}

/** Skips a test that signs someone up when magnozy-be's Postgres (the mail outbox) is out of reach. */
async function skipWithoutDatabase(): Promise<void> {
  test.skip(
    !(await verifyDatabaseConnection()),
    'DATABASE_URL must reach magnozy-be Postgres (auth.mail_outbox)',
  );
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test.describe('Visual Regression — public and status screens', () => {
  // The tour's clock reads in the viewer's zone: the organization's, wherever CI runs.
  test.use({ timezoneId: 'Asia/Kolkata', viewport: APP_VIEWPORTS.desktop });

  for (const scheme of SCHEMES) {
    test(`sign-in (${scheme})`, async ({ page }) => {
      await pinTheTourClock(page);
      await seedScheme(page, scheme);
      await gotoApp(page, '/login');
      await expectSignInReady(page);
      await settled(page);
      await expectScheme(page, scheme);
      await shoot(page, `sign-in-${scheme}.png`);
    });

    test(`two-factor (${scheme})`, async ({ page }) => {
      await pinTheTourClock(page);
      await seedScheme(page, scheme);
      await gotoApp(page, '/login/two-factor');
      await expect(page.getByTestId('mfa-page')).toBeVisible({ timeout: 15_000 });
      await settled(page);
      await expectScheme(page, scheme);
      await shoot(page, `two-factor-${scheme}.png`);
    });

    test(`invite error (${scheme})`, async ({ page }) => {
      // A link without its token: the card's error copy ("revoked"), decided without a request.
      await seedScheme(page, scheme);
      await gotoApp(page, '/invite/inv_missing');
      await expect(page.getByTestId('accept-invite-card')).toHaveAttribute(
        'data-view',
        'revoked',
        { timeout: 15_000 },
      );
      await settled(page);
      await expectScheme(page, scheme);
      await shoot(page, `invite-error-${scheme}.png`);
    });

    test(`404 (${scheme})`, async ({ page }) => {
      await seedScheme(page, scheme);
      await gotoApp(page, '/definitely-not-a-route');
      await expect(page.getByTestId('not-found-page')).toBeVisible({ timeout: 10_000 });
      await settled(page);
      await expectScheme(page, scheme);
      await shoot(page, `not-found-${scheme}.png`);
    });
  }

  // Theme-axis extremes, pinned on the invite card: a `card` slot with a button, which the
  // elevation, shape and separation axes all restyle (the sign-in screen has no card).
  test('invite card (theme extremes — floating elevation + sharp shape)', async ({
    page,
  }) => {
    await gotoApp(page, '/invite/inv_missing');
    await expect(page.getByTestId('accept-invite-card')).toHaveAttribute(
      'data-view',
      'revoked',
      { timeout: 15_000 },
    );
    await page.evaluate(() => {
      document.documentElement.dataset.elevation = 'floating';
      document.documentElement.dataset.shape = 'sharp';
    });
    await settled(page);
    await shoot(page, 'invite-error-theme-extremes.png');
  });

  test('invite card (dark + amoled contrast + hairline separation)', async ({ page }) => {
    await seedDarkMode(page);
    await gotoApp(page, '/invite/inv_missing');
    await expect(page.getByTestId('accept-invite-card')).toHaveAttribute(
      'data-view',
      'revoked',
      { timeout: 15_000 },
    );
    await page.evaluate(() => {
      document.documentElement.dataset.contrast = 'amoled';
      document.documentElement.dataset.separation = 'hairline';
    });
    await settled(page);
    await expectScheme(page, 'dark');
    await shoot(page, 'invite-error-dark-amoled-hairline.png');
  });
});

test.describe('Visual Regression — onboarding', () => {
  test.use({ viewport: APP_VIEWPORTS.desktop });

  for (const scheme of SCHEMES) {
    test(`onboarding card (${scheme})`, async ({ page }) => {
      await skipWithoutDatabase();
      await pinTheTourClock(page);
      await seedScheme(page, scheme);
      await signUpAndOpenOnboarding(page, { firstName: 'Riya' });
      await settled(page);
      await expectScheme(page, scheme);
      await shoot(page, `onboarding-${scheme}.png`, { mask: signedInMask(page) });
    });
  }
});

test.describe('Visual Regression — paused workspace', () => {
  test.use({ viewport: APP_VIEWPORTS.desktop });

  for (const scheme of SCHEMES) {
    test(`paused (${scheme})`, async ({ page }) => {
      await skipWithoutDatabase();
      await pinTheTourClock(page);
      await seedScheme(page, scheme);
      // The status is the app's to render: every answer names the organization SUSPENDED from
      // the session's first read, so entering it meets the paused guard.
      await readTeamOrganizationsAsPaused(page);
      const { slug } = await signInAsNewOrganizationOwner(page, {
        name: ORGANIZATION_NAME,
      });
      await navigateInApp(page, `/organization/${slug}`);
      await expect(page).toHaveURL(
        (url) => url.pathname === `/organization/${slug}/paused`,
        {
          timeout: 15_000,
        },
      );
      await expect(page.getByTestId('suspended-page')).toBeVisible({ timeout: 15_000 });
      await settled(page);
      await expectScheme(page, scheme);
      await shoot(page, `paused-${scheme}.png`, { mask: signedInMask(page) });
    });
  }
});

/**
 * The organization: one new owner and one new organization per scheme, walked screen by screen
 * in one page — a sign-up per screen would spend magnozy-be's per-IP auth caps (send-code,
 * refresh) and 429 the run. Serial, so the screens share the session in order.
 */
for (const scheme of SCHEMES) {
  test.describe(`Visual Regression — organization (${scheme})`, () => {
    test.describe.configure({ mode: 'serial' });

    let page: Page;
    let slug = '';

    test.beforeAll(async ({ browser }, testInfo) => {
      await skipWithoutDatabase();
      const { baseURL, storageState, userAgent, deviceScaleFactor } =
        testInfo.project.use;
      const context = await browser.newContext({
        baseURL,
        storageState,
        userAgent,
        deviceScaleFactor,
        viewport: APP_VIEWPORTS.desktop,
        reducedMotion: 'reduce',
      });
      page = await context.newPage();
      await pinTheTourClock(page);
      await seedScheme(page, scheme);
      ({ slug } = await openNewOrganizationOnAutomations(page, {
        name: ORGANIZATION_NAME,
      }));
      await settled(page);
      await expectScheme(page, scheme);
    });

    test.afterAll(async () => {
      await page?.context().close();
    });

    // The organization shell on its home, Automations, at the desktop (1440) and phone (375)
    // tiers. A new organization's list is its empty state, so a fixed clock holds every pixel.
    for (const tier of ['desktop', 'phone'] as const) {
      test(`automations (${tier}, ${scheme})`, async () => {
        await page.setViewportSize(APP_VIEWPORTS[tier]);
        await navigateInApp(page, `/organization/${slug}/automations`);
        await expectSectionReady(page, 'automations');
        await shoot(page, `automations-${tier}-${scheme}.png`, {
          budget: DATA_BUDGET,
          mask: signedInMask(page),
        });
        await page.setViewportSize(APP_VIEWPORTS.desktop);
      });
    }

    for (const section of ['broadcasts', 'audience'] as const satisfies LaunchSection[]) {
      test(`${section} list (${scheme})`, async () => {
        await navigateInApp(page, `/organization/${slug}/${section}`);
        await expectSectionReady(page, section);
        await shoot(page, `${section}-${scheme}.png`, {
          budget: DATA_BUDGET,
          mask: signedInMask(page),
        });
      });
    }

    test(`settings sheet — Appearance (${scheme})`, async () => {
      await navigateInApp(page, `/organization/${slug}/automations`);
      await expectSectionReady(page, 'automations');
      await openSettingsHash(page, 'account', 'appearance');
      await shoot(page, `settings-appearance-${scheme}.png`, {
        mask: signedInMask(page),
      });
      await page.evaluate(() => {
        window.location.hash = '';
      });
      await expect(page.getByTestId('settings-modal')).toHaveCount(0, {
        timeout: 15_000,
      });
    });

    test(`workspaces (${scheme})`, async () => {
      await navigateInApp(page, '/workspaces');
      await expect(page.getByTestId('organization-page')).toBeVisible({
        timeout: 15_000,
      });
      await expect(page.getByTestId('organization-picker-loading')).toHaveCount(0, {
        timeout: 15_000,
      });
      await shoot(page, `workspaces-${scheme}.png`, {
        budget: DATA_BUDGET,
        mask: signedInMask(page),
      });
    });

    test(`forbidden (${scheme})`, async () => {
      await navigateInApp(page, `/organization/${slug}/forbidden`);
      await expect(page.getByTestId('forbidden-page')).toBeVisible({ timeout: 15_000 });
      await shoot(page, `forbidden-${scheme}.png`, { mask: signedInMask(page) });
    });
  });
}
