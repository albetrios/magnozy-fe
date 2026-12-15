import { expect, test } from '@playwright/test';

import {
  authenticateViaEmailCodeAndLand,
  registerNewUserAndGoToDashboard,
} from '@/tests/utils/e2e-auth.ts';
import {
  byTestId,
  openNotificationCenter,
  openSettingsHash,
} from '@/tests/utils/e2e-hybrid.ts';
import { verifyDatabaseConnection } from '@/tests/utils/e2e-session.ts';

/**
 * Account settings + header UX for a signed-in account: the profile save bar,
 * the sessions and notifications sections, the danger-zone delete hand-over,
 * and the notification center behind the bell. These are account
 * surfaces — the same in any workspace — so a plain registration is enough.
 */

test.describe('Account settings', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (mail_outbox)',
    );
    await registerNewUserAndGoToDashboard(page);
  });

  test(
    'profile saves straight from the save bar and survives a reload',
    { tag: '@smoke' },
    async ({ page }) => {
      await openSettingsHash(page, 'account', 'profile');
      await expect(page.getByTestId('settings-section-profile')).toBeVisible({
        timeout: 15000,
      });
      await expect(page.getByTestId('profile-form')).toBeVisible();
      // a11y guard: the fields are labelled.
      await expect(page.getByLabel('Name', { exact: true })).toBeVisible();
      await expect(page.getByLabel('What you do')).toBeVisible();

      // Profile saves with no confirm step (D55): Save, a toast, and a clean form.
      const name = `Ada Lovelace ${Date.now().toString(36)}`;
      await page.getByTestId('profile-name').fill(name);
      await page.getByTestId('profile-title').fill('Analyst');
      const saved = page.waitForResponse(
        (response) =>
          response.request().method() === 'PATCH' &&
          response.url().includes('/users/me') &&
          response.ok(),
      );
      await page.getByTestId('profile-save').click();
      await saved;
      await expect(page.getByText('Profile saved')).toBeVisible();
      await expect(page.getByTestId('profile-save')).toBeDisabled();
      // The hero follows the saved name.
      await expect(page.getByTestId('profile-hero')).toContainText(name);

      // A cold load reads the profile back from magnozy-be.
      await page.reload();
      await expect(page.getByTestId('profile-name')).toHaveValue(name, {
        timeout: 30000,
      });
      await expect(page.getByTestId('profile-title')).toHaveValue('Analyst');
    },
  );

  test('an emptied name cannot be saved', async ({ page }) => {
    await openSettingsHash(page, 'account', 'profile');
    await expect(page.getByTestId('profile-form')).toBeVisible({ timeout: 15000 });

    // The error shows only for an edit (by design) and a new account has no saved name,
    // so save one first, then clear it.
    await page.getByTestId('profile-name').fill('Someone');
    await page.getByTestId('profile-save').click();
    await expect(page.getByTestId('profile-save')).toBeDisabled({ timeout: 15000 });
    await page.getByTestId('profile-name').fill('');
    await expect(page.getByTestId('profile-save')).toBeDisabled();
    await expect(page.getByText("Your name can't be empty.")).toBeVisible();
  });

  test('sessions section renders the active-session surface', async ({ page }) => {
    await openSettingsHash(page, 'account', 'sessions');
    await expect(page.getByTestId('settings-account-sessions')).toBeVisible({
      timeout: 15000,
    });
    // This browser's own session is listed.
    await expect(page.getByTestId('session-row').first()).toBeVisible({ timeout: 15000 });
  });

  test('notifications section renders the delivery preferences', async ({ page }) => {
    await openSettingsHash(page, 'account', 'notifications');
    await expect(page.getByTestId('settings-section-notifications')).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByTestId('notifications-matrix')).toBeVisible({
      timeout: 15000,
    });
    // a11y guard: each preference is a named switch.
    await expect(page.getByTestId('notifications-switch-weekly')).toHaveRole('switch');
  });

  test('an owner deleting their account is sent to hand the workspace over first', async ({
    page,
  }) => {
    await openSettingsHash(page, 'account', 'account');
    await expect(page.getByTestId('settings-section-account')).toBeVisible({
      timeout: 15000,
    });

    // The new user owns the workspace onboarding made: delete is blocked until it is
    // transferred or deleted (never actually delete in an E2E run).
    await expect(page.getByTestId('account-delete')).toBeVisible();
    await page.getByTestId('account-delete').click();
    const block = page.getByTestId('account-delete-block');
    await expect(block).toBeVisible();
    await expect(block).toHaveRole('alertdialog');
    await page.getByTestId('account-delete-block-cancel').click();
    await expect(block).toHaveCount(0);
    await expect(page.getByTestId('account-delete-confirm')).toHaveCount(0);
  });

  test('the bell opens the notification center', async ({ page }) => {
    // Notifications moved from the Account menu to a bell before You (D2).
    await expect(page.getByRole('button', { name: /notifications/i })).toBeVisible();
    await openNotificationCenter(page);
  });

  test('profile save is disabled on a pristine form and enables after an edit', async ({
    page,
  }) => {
    await openSettingsHash(page, 'account', 'profile');
    await expect(page.getByTestId('profile-form')).toBeVisible({ timeout: 15000 });

    // No changes yet → the save button is gated by isDirty.
    await expect(page.getByTestId('profile-save')).toBeDisabled();
    await page.getByTestId('profile-name').fill('Grace Hopper E2E');
    await expect(page.getByTestId('profile-save')).toBeEnabled();
    await expect(page.getByText('You have unsaved changes.')).toBeVisible();
  });

  test('the notification center closes on Escape', async ({ page }) => {
    await openNotificationCenter(page);

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('notification-popover')).not.toBeVisible();
  });
});

/**
 * QA-9: the settings search filters the rail but does not navigate, so the pane
 * keeps showing whatever was open. When the filter dropped that section, the
 * modal contradicted itself — the open panel had no entry in the rail beside it.
 */
test.describe('Account settings — search', () => {
  test('the open section stays in the rail while an unrelated search runs', async ({
    page,
  }) => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (mail_outbox)',
    );
    await registerNewUserAndGoToDashboard(page);
    await openSettingsHash(page, 'account', 'profile');
    await expect(page.getByTestId('settings-section-profile')).toBeVisible({
      timeout: 15000,
    });

    await page.getByTestId('settings-search').fill('passkey');

    // Security matched the query; Profile did not — and is still listed,
    // because it is the section filling the pane.
    await expect(page.getByTestId('settings-nav-account-security')).toBeVisible();
    await expect(page.getByTestId('settings-nav-account-sessions')).toBeHidden();
    const profile = page.getByTestId('settings-nav-account-profile');
    await expect(profile).toBeVisible();
    await expect(profile).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('settings-section-profile')).toBeVisible();
  });
});

/**
 * QA-6 reported the Profile Email field as "disabled but empty". It is not: the
 * address is there, it survives a reload, and — unlike the fields beside it —
 * it is readable from the DOM `value` ATTRIBUTE as well as the property.
 *
 * That distinction is the whole point of the second half of this test. The
 * editable fields are `register()`-ed, so React never writes their attribute
 * and `getAttribute('value')` is `null` for text a user can plainly see; the
 * Email field is controlled, so its attribute is written. An inspector that
 * reads attributes therefore reports the editable fields as empty and the Email
 * field as filled — the exact opposite of the report, and the same measurement
 * trap that produced QA-1.
 */
test.describe('Account settings — profile identity', () => {
  test('the Profile Email shows the signed-in address, before and after a reload', async ({
    page,
  }) => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (mail_outbox)',
    );
    const { email } = await authenticateViaEmailCodeAndLand(page);

    await openSettingsHash(page, 'account', 'profile');
    await expect(page.getByTestId('profile-email')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('profile-email')).toHaveValue(email);
    // Read-only, not disabled: it stays focusable and is announced (aria-readonly).
    await expect(page.getByTestId('profile-email')).not.toBeEditable();
    // The launch sign-up asks no name (L18): give the account one, so the Name field has
    // text to read after the reload.
    await page.getByTestId('profile-name').fill('Ada Lovelace');
    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === 'PATCH' && response.url().includes('/users/me'),
    );
    await byTestId(page, 'profile-save').click();
    expect((await saved).ok()).toBe(true);

    // A cold boot rebuilds the session from the refresh cookie, which is the
    // path that has to re-supply the address rather than carrying it over.
    await page.reload();
    await expect(page.getByTestId('profile-email')).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId('profile-email')).toHaveValue(email);

    const readings = await page.evaluate(() => {
      const field = (id: string) =>
        document.querySelector<HTMLInputElement>(`[data-testid="${id}"]`);
      return {
        emailAttribute: field('profile-email')?.getAttribute('value') ?? null,
        nameAttribute: field('profile-name')?.getAttribute('value') ?? null,
        nameProperty: field('profile-name')?.value ?? null,
      };
    });
    expect(readings.emailAttribute).toBe(email);
    // The trap, pinned: the Name field carries text with no `value` attribute.
    expect(readings.nameAttribute).toBeNull();
    expect(readings.nameProperty).toBe('Ada Lovelace');
  });
});
