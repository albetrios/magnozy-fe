import { expect, test } from '@playwright/test';

import { registerNewUserAndGoToDashboard } from '@/tests/utils/e2e-auth.ts';
import {
  chooseThemeMode,
  clickTestId,
  openAccountMenu,
} from '@/tests/utils/e2e-hybrid.ts';
import { verifyDatabaseConnection } from '@/tests/utils/e2e-session.ts';

/**
 * Theme mode: Light / Dark from the You menu's Theme row, System from Settings →
 * Appearance (D24). Dark mode
 * is the `.dark` class on the document element (managed by useThemeStore), so
 * the assertion reads the real applied state, not just the menu.
 */

test.describe('Theme mode', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (mail_outbox)',
    );
    await registerNewUserAndGoToDashboard(page);
  });

  test('switches to dark and back to light', async ({ page }) => {
    const html = page.locator('html');

    await chooseThemeMode(page, 'dark');
    await expect(html).toHaveClass(/dark/);

    await chooseThemeMode(page, 'light');
    await expect(html).not.toHaveClass(/dark/);
  });

  test('the You menu offers Light and Dark; System lives in Settings → Appearance', async ({
    page,
  }) => {
    await openAccountMenu(page);
    // The You menu's Theme row is a labelled group of two menu radios (D24, D78).
    const row = page.getByRole('group', { name: 'Theme' });
    await expect(row.getByRole('menuitemradio', { name: 'Light mode' })).toBeVisible();
    await expect(row.getByRole('menuitemradio', { name: 'Dark mode' })).toBeVisible();
    await expect(page.getByTestId('account-menu-theme-system')).toHaveCount(0);

    // Settings → Appearance offers all three, and choosing System applies it.
    await clickTestId(page, 'account-menu-appearance');
    const themes = page.getByRole('group', { name: 'Choose a theme' });
    await expect(themes.getByRole('button')).toHaveCount(3);
    await clickTestId(page, 'appearance-theme-system');
    await expect(page.getByTestId('appearance-theme-system')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('theme-preference')))
      .toContain('system');
  });

  test('dark selection persists across a full page reload', async ({ page }) => {
    const html = page.locator('html');

    await chooseThemeMode(page, 'dark');
    await expect(html).toHaveClass(/dark/);

    // useThemeStore persists to localStorage('theme-preference'); a cold reload
    // must re-apply .dark before first paint, not fall back to light/system.
    await page.reload();
    await expect(html).toHaveClass(/dark/, { timeout: 5000 });

    const persisted = await page.evaluate(() => localStorage.getItem('theme-preference'));
    expect(persisted).toContain('dark');
  });

  test('system mode follows the OS prefers-color-scheme', async ({ page }) => {
    const html = page.locator('html');

    // System is chosen in Settings → Appearance (D24), not the You menu: seed it.
    await page.evaluate(() =>
      localStorage.setItem(
        'theme-preference',
        JSON.stringify({ state: { theme: 'system' }, version: 9 }),
      ),
    );
    await page.reload();

    // In system mode the applied theme tracks the emulated OS preference live
    // (useThemeStore re-applies on the matchMedia 'change' event).
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveClass(/dark/);

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).not.toHaveClass(/dark/);
  });
});
