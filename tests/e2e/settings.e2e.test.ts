import { expect, test } from '@playwright/test';

import { registerNewUserAndGoToDashboard } from '@/tests/utils/e2e-auth.ts';
import { byTestId, openAccountMenu, openSettingsHash } from '@/tests/utils/e2e-hybrid.ts';

test.describe('Settings modal (hash-driven)', () => {
  test.beforeEach(async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
  });

  test('opens from the You menu and writes the hash', async ({ page }) => {
    await openAccountMenu(page);
    // The You menu's settings rows open the modal at their section (D3).
    await expect(byTestId(page, 'account-menu-security')).toBeVisible();
    await byTestId(page, 'user-menu-settings').click();

    await expect(page.getByTestId('settings-modal')).toBeVisible();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page).toHaveURL(/#settings\/account\/profile$/);
    await expect(page.getByTestId('settings-section-profile')).toBeVisible();
    // The section's own nav row is the current page.
    await expect(page.getByTestId('settings-nav-account-profile')).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('the You menu Security row opens the security section', async ({ page }) => {
    await openAccountMenu(page);
    await byTestId(page, 'account-menu-security').click();
    await expect(page).toHaveURL(/#settings\/account\/security$/);
    await expect(page.getByTestId('settings-section-security')).toBeVisible({
      timeout: 10000,
    });
  });

  test('deep link opens the requested section over the page', async ({ page }) => {
    await openSettingsHash(page, 'account', 'security');
    await expect(page.getByTestId('settings-section-security')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByTestId('automations-page')).toBeAttached();
  });

  test('account nav sections render profile and security panels', async ({ page }) => {
    await openSettingsHash(page, 'account', 'profile');
    await expect(page.getByTestId('settings-section-profile')).toBeVisible();

    await page.getByTestId('settings-nav-account-security').click();
    await expect(page).toHaveURL(/#settings\/account\/security$/);
    await expect(page.getByTestId('settings-section-security')).toBeVisible({
      timeout: 10000,
    });
  });

  test('an unknown section hash is rewritten to the canonical default deep link', async ({
    page,
  }) => {
    await page.evaluate(() => {
      window.location.hash = '#settings/account/does-not-exist-xyz';
    });
    await expect(page.getByTestId('settings-modal')).toBeVisible({ timeout: 15000 });
    // Invalid scope/section falls back to account/profile and the URL is canonicalized.
    await expect(page.getByTestId('settings-section-profile')).toBeVisible({
      timeout: 10000,
    });
    await expect(page).toHaveURL(/#settings\/account\/profile$/);
  });

  test('a bare settings hash opens account profile and canonicalizes the URL', async ({
    page,
  }) => {
    await page.evaluate(() => {
      window.location.hash = '#settings';
    });
    await expect(page.getByTestId('settings-modal')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('settings-section-profile')).toBeVisible({
      timeout: 10000,
    });
    await expect(page).toHaveURL(/#settings\/account\/profile$/);
  });

  test('closing the modal clears the settings hash so a refresh will not reopen it', async ({
    page,
  }) => {
    await openSettingsHash(page, 'account', 'security');
    await expect(page.getByTestId('settings-section-security')).toBeVisible({
      timeout: 10000,
    });

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('settings-modal')).not.toBeVisible();
    await expect(page).not.toHaveURL(/#settings/);
  });

  test('the workspace nav opens General and Members for the owner', async ({ page }) => {
    await openSettingsHash(page, 'account', 'profile');
    await page.getByTestId('settings-nav-organization-general').click();
    await expect(page).toHaveURL(/#settings\/organization\/general$/);
    await expect(page.getByTestId('settings-section-org-general')).toBeVisible({
      timeout: 10000,
    });

    await page.getByTestId('settings-nav-organization-members').click();
    await expect(page).toHaveURL(/#settings\/organization\/members$/);
    await expect(page.getByTestId('settings-section-org-members')).toBeVisible({
      timeout: 10000,
    });
    // The owner who made the workspace is its one member.
    await expect(page.getByTestId('members-row')).toHaveCount(1, { timeout: 10000 });

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('settings-modal')).not.toBeVisible();
  });
});
