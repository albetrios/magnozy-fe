import { expect, type Page, test } from '@playwright/test';

import {
  APP_VIEWPORTS,
  expectRoomLoaded,
  openNewOrganization,
} from '@/tests/utils/e2e-app.ts';
import {
  navigateInApp,
  registerNewUserAndGoToDashboard,
} from '@/tests/utils/e2e-auth.ts';
import {
  DARK_HTML_CLASS,
  expectAuthScreenReady,
  gotoApp,
  seedDarkMode,
} from '@/tests/utils/e2e-hybrid.ts';
import { verifyDatabaseConnection } from '@/tests/utils/e2e-session.ts';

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

/**
 * The settled screen: the boot splash (index.html's `#app-splash`) gone — a
 * cold load renders the route under the splash first, so a 404 is "visible"
 * while the splash still covers it — and the transient layers hidden.
 */
/**
 * The sign-in screen's tour paints the viewer's clock and day — the sheet's rows, its open or
 * closed state, the time in its headlines — so its shots hold one: {@link FIXED_NOW} in the
 * organization's zone (Monday 15:30, the sheet open). Date only, as the Dashboard's shot: timers keep running.
 */
async function pinTheTourClock(page: Page): Promise<void> {
  await page.clock.setFixedTime(FIXED_NOW);
}

async function settled(page: Page): Promise<void> {
  await expect(page.locator('#app-splash')).toHaveCount(0, { timeout: 30_000 });
  await page.addStyleTag({ content: HIDE_TRANSIENT });
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test.describe('Visual Regression', () => {
  test.describe('the sign-in screen', () => {
    // The tour's clock reads in the viewer's zone: the organization's, wherever CI runs.
    test.use({ timezoneId: 'Asia/Kolkata' });

    test('login page (light mode)', async ({ page }) => {
      await pinTheTourClock(page);
      await gotoApp(page, '/login');
      await expectAuthScreenReady(page);
      await settled(page);
      await expect(page).toHaveScreenshot('login-light.png', {
        fullPage: true,
        maxDiffPixelRatio: 0.02,
        animations: 'disabled',
      });
    });

    test('login page (dark mode)', async ({ page }) => {
      await pinTheTourClock(page);
      await seedDarkMode(page);
      await gotoApp(page, '/login');
      await expectAuthScreenReady(page);
      await settled(page);
      await expect(page.locator('html')).toHaveClass(DARK_HTML_CLASS);
      await expect(page).toHaveScreenshot('login-dark.png', {
        fullPage: true,
        maxDiffPixelRatio: 0.02,
        animations: 'disabled',
      });
    });

    test('login page (theme extremes — floating elevation + glow focus)', async ({
      page,
    }) => {
      await pinTheTourClock(page);
      await gotoApp(page, '/login');
      await page.evaluate(() => {
        document.documentElement.dataset.elevation = 'floating';
        document.documentElement.dataset.focus = 'glow';
      });
      await expectAuthScreenReady(page);
      await settled(page);
      await expect(page).toHaveScreenshot('login-theme-extremes.png', {
        fullPage: true,
        maxDiffPixelRatio: 0.02,
        animations: 'disabled',
      });
    });

    test('login page (dark + hairline separation)', async ({ page }) => {
      await pinTheTourClock(page);
      await seedDarkMode(page);
      await gotoApp(page, '/login');
      await page.evaluate(() => {
        document.documentElement.dataset.separation = 'hairline';
        document.documentElement.dataset.menu = 'glass';
      });
      await expectAuthScreenReady(page);
      await settled(page);
      await expect(page.locator('html')).toHaveClass(DARK_HTML_CLASS);
      await expect(page).toHaveScreenshot('login-dark-glass-hairline.png', {
        fullPage: true,
        maxDiffPixelRatio: 0.02,
        animations: 'disabled',
      });
    });
  });

  // The organization home: where a member lands, the Dashboard.
  test('the Dashboard (the organization home)', async ({ page }) => {
    // Date only: timers keep running, so boot, refresh and toasts behave as live.
    await page.clock.setFixedTime(FIXED_NOW);
    // One first name every run: the greeting's length decides whether its row
    // wraps, and a random full name moved the whole page down when it did.
    await registerNewUserAndGoToDashboard(page, { firstName: 'Riya' });
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 15000 });
    // Loaded, not the first load's in-place skeleton: the page is busy until the
    // page has answered.
    await expect(page.getByTestId('dashboard-page')).not.toHaveAttribute('aria-busy', {
      timeout: 15000,
    });
    await settled(page);

    await expect(page).toHaveScreenshot('today.png', {
      fullPage: true,
      maxDiffPixelRatio: 0.03,
      animations: 'disabled',
      // A new user every run: their avatar.
      mask: [page.getByTestId('user-menu-trigger')],
    });
  });

  test('404 page (light mode)', async ({ page }) => {
    await gotoApp(page, '/definitely-not-a-route');
    await expect(page.getByTestId('not-found-page')).toBeVisible({ timeout: 10000 });
    await settled(page);
    await expect(page).toHaveScreenshot('404-light.png', {
      fullPage: true,
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
    });
  });

  test('404 page (dark mode)', async ({ page }) => {
    await seedDarkMode(page);
    await gotoApp(page, '/definitely-not-a-route');
    await expect(page.getByTestId('not-found-page')).toBeVisible({ timeout: 10000 });
    await settled(page);
    await expect(page.locator('html')).toHaveClass(DARK_HTML_CLASS);
    await expect(page).toHaveScreenshot('404-dark.png', {
      fullPage: true,
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
    });
  });

  test('accept-invite error card (light mode)', async ({ page }) => {
    // The error card is a SIGNED-IN state: the route is auth-required (INV-4), so a
    // guest is redirected to sign-in before this page ever renders.
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach meepzo-be Postgres (mail_outbox)',
    );
    await registerNewUserAndGoToDashboard(page);
    await navigateInApp(page, '/accept-invite/inv_expired');
    await expect(page.getByTestId('accept-invite-error')).toBeVisible({
      timeout: 10000,
    });
    await settled(page);
    await expect(page).toHaveScreenshot('accept-invite-error-light.png', {
      fullPage: true,
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
    });
  });
});
// The organization shell and its Dashboard, at the desktop and phone tiers and in dark. The
// Dashboard is an empty state with no live times, so a fixed clock holds every pixel still.
const SHELL_PASSES = [
  { tier: 'desktop', scheme: 'light' },
  { tier: 'phone', scheme: 'light' },
  { tier: 'desktop', scheme: 'dark' },
] as const;

test.describe('Visual Regression — organization shell', () => {
  for (const { tier, scheme } of SHELL_PASSES) {
    const variant = scheme === 'dark' ? 'dark' : tier;
    test(`the Dashboard of a new organization (${tier}, ${scheme})`, async ({ page }) => {
      test.skip(
        !(await verifyDatabaseConnection()),
        'DATABASE_URL must reach meepzo-be Postgres (auth.mail_outbox)',
      );
      await page.setViewportSize(APP_VIEWPORTS[tier]);
      await page.clock.setFixedTime(FIXED_NOW);
      if (scheme === 'dark') await seedDarkMode(page);
      // One organization name every run: the header shows it.
      await openNewOrganization(page, { name: 'Riya Studio' });
      await settled(page);
      if (scheme === 'dark')
        await expect(page.locator('html')).toHaveClass(DARK_HTML_CLASS);
      await expectRoomLoaded(page, 'dashboard');
      await expect(page).toHaveScreenshot(`room-dashboard-${variant}.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.03,
        animations: 'disabled',
        // A new owner every run: their avatar.
        mask: [page.getByTestId('user-menu-trigger')],
      });
    });
  }
});
