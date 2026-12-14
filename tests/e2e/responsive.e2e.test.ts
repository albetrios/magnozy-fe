import { expect, type Page, test } from '@playwright/test';

import { registerNewUserAndGoToDashboard } from '@/tests/utils/e2e-auth.ts';
import { expectLoginFormReady } from '@/tests/utils/e2e-hybrid.ts';

/**
 * Responsive guardrails at the smallest supported width (320px).
 * The app must hold from 320px up to 27" — these assert the hard floor:
 * no horizontal scroll, and the settings modal collapses to its mobile layout.
 */
const SMALL_PHONE = { width: 320, height: 640 };
const TABLET = { width: 768, height: 1024 };
const DESKTOP = { width: 1280, height: 800 };

/** Horizontal overflow in px — should be ~0 (allow 1px for sub-pixel rounding). */
async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

test.describe('Responsive @ 320px', () => {
  test.use({ viewport: SMALL_PHONE });

  test('login page fits with no horizontal scroll', async ({ page }) => {
    await page.goto('/login');
    await expectLoginFormReady(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  });

  test('Today (app shell) fits with no horizontal scroll', async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
    await expect(page.getByTestId('automations-page')).toBeVisible();
    // Sidebar is an off-canvas drawer on mobile; content must not overflow.
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  });

  test('settings on a phone pushes list → page (one at a time) and fits', async ({
    page,
  }) => {
    await registerNewUserAndGoToDashboard(page);
    const orgPath = new URL(page.url()).pathname.replace(/\/$/, '');
    await page.goto(`${orgPath}#settings/account/profile`);

    await expect(page.getByTestId('settings-modal')).toBeVisible();
    // A section deep link opens its page: the page bar's Back leads to the list, and the
    // list is hidden while the page shows.
    await expect(page.getByTestId('settings-section-profile')).toBeVisible();
    await expect(page.getByTestId('settings-page-bar')).toBeVisible();
    await expect(page.getByTestId('settings-nav')).toBeHidden();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);

    await page.getByTestId('settings-back').click();
    await expect(page.getByTestId('settings-nav')).toBeVisible();
    await expect(page.getByTestId('settings-content')).toBeHidden();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  });
});

test.describe('Responsive @ 768px (tablet)', () => {
  test.use({ viewport: TABLET });

  test('login page fits with no horizontal scroll', async ({ page }) => {
    await page.goto('/login');
    await expectLoginFormReady(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  });

  test('Today (app shell) fits with no horizontal scroll', async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
    await expect(page.getByTestId('automations-page')).toBeVisible();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  });
});

test.describe('Responsive @ 1280px (desktop)', () => {
  test.use({ viewport: DESKTOP });

  test('settings modal shows the nav beside the page (no phone page bar) and fits', async ({
    page,
  }) => {
    await registerNewUserAndGoToDashboard(page);
    const orgPath = new URL(page.url()).pathname.replace(/\/$/, '');
    await page.goto(`${orgPath}#settings/account/profile`);

    await expect(page.getByTestId('settings-modal')).toBeVisible();
    // Desktop: the sidebar nav drives navigation; the mobile picker is hidden
    // (inverse of the 320px case).
    await expect(page.getByTestId('settings-nav')).toBeVisible();
    await expect(page.getByTestId('settings-section-profile')).toBeVisible();
    await expect(page.getByTestId('settings-page-bar')).toBeHidden();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  });
});
