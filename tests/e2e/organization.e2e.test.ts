import { expect, type Page, test } from '@playwright/test';

import {
  createTeamOrgAndOpenHome,
  openOrganizationSwitcher,
  registerNewUserAndGoToDashboard,
} from '@/tests/utils/e2e-auth.ts';
import { byTestId, gotoApp, navigateAuthenticated } from '@/tests/utils/e2e-hybrid.ts';

/**
 * Opens "Create organization" from the workspace picker (`/workspaces`, D10). The identity
 * menu's Create workspace goes to onboarding instead (D29), so the picker is the one way into
 * the create dialog.
 */
async function openCreateFromPicker(page: Page): Promise<void> {
  await registerNewUserAndGoToDashboard(page);
  await navigateAuthenticated(page, '/workspaces');
  await expect(page.getByTestId('organization-page')).toBeVisible({ timeout: 10000 });
  await byTestId(page, 'organization-picker-create').click();
  await expect(page.getByTestId('create-organization-dialog-form')).toBeVisible();
}

test.describe('Workspace picker', () => {
  test('redirects unauthenticated visitors to login (old and new URL)', async ({
    page,
  }) => {
    await gotoApp(page, '/workspaces');
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
    await gotoApp(page, '/organization');
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
  });

  test('lists a provisioned member’s organization and leads back into it', async ({
    page,
  }) => {
    await registerNewUserAndGoToDashboard(page);
    const slug = /^\/organization\/([^/]+)\//.exec(new URL(page.url()).pathname)?.[1];
    // The old `/organization` address leads to the picker at `/workspaces` (D10).
    await navigateAuthenticated(page, '/organization');
    await expect(page).toHaveURL(/\/workspaces(?:[?#]|$)/, { timeout: 10000 });
    await expect(page.getByTestId('organization-page')).toBeVisible({ timeout: 10000 });

    await page.getByTestId(`organization-picker-option-${slug ?? ''}`).click();
    await expect(page).toHaveURL(
      (url) => url.href.includes(`/organization/${slug ?? ''}/automations`),
      {
        timeout: 15000,
      },
    );
    await expect(page.getByTestId('automations-page')).toBeVisible();
  });

  test('the identity menu opens as an accessible panel and closes on Escape', async ({
    page,
  }) => {
    await registerNewUserAndGoToDashboard(page);
    const { slug, name } = await createTeamOrgAndOpenHome(page);
    // a11y guard: the trigger says what it shows, then what it does.
    // Two literal checks, not a RegExp built from the name (semgrep detect-non-literal-regexp).
    const identityButton = page.getByTestId('identity-button');
    await expect(identityButton).toHaveAccessibleName(/switch workspace/i);
    await expect(identityButton).toContainText(name);
    await openOrganizationSwitcher(page);

    // a11y guard: the panel is a menu named for what it holds (D78).
    const panel = page.getByRole('menu', { name: 'Workspace and account' });
    await expect(panel).toBeVisible();
    const current = page.getByTestId(`identity-workspace-${slug}`);
    await expect(current).toBeVisible({ timeout: 10000 });
    await expect(current).toHaveAttribute('aria-current', 'true');

    await page.keyboard.press('Escape');
    await expect(current).toBeHidden();
    await expect(page.getByTestId('identity-menu')).toHaveCount(0);
  });

  test('the create-organization action opens the create dialog', async ({ page }) => {
    await openCreateFromPicker(page);
    await expect(page.getByTestId('create-organization-dialog-name')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /create organization/i }),
    ).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('create-organization-dialog-form')).toBeHidden();
  });

  /**
   * QA-7: an invalid Workspace URL stopped the submit and said nothing at all —
   * the dialog stayed open, the page did not move, and the form held no
   * `role="alert"`. Pressing Create looked like a dead button.
   */
  test('an invalid Workspace URL is explained, not silently refused', async ({
    page,
  }) => {
    await openCreateFromPicker(page);

    await byTestId(page, 'create-organization-dialog-name').fill('QA Org');
    await byTestId(page, 'create-organization-dialog-slug').fill('QA Org 4877!');
    await byTestId(page, 'create-organization-dialog-submit').click();

    const error = byTestId(page, 'create-organization-dialog-slug-error');
    await expect(error).toBeVisible();
    await expect(error).toHaveText(
      /letters and numbers, with single dashes between them/i,
    );
    await expect(byTestId(page, 'create-organization-dialog-slug')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    // Still on the form, and nothing was created.
    await expect(page.getByTestId('create-organization-dialog-form')).toBeVisible();
    await expect(page).not.toHaveURL(/\/organization\/qa-org/);
  });

  test('the identity menu lists both workspaces after a create', async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
    const first = /^\/organization\/([^/]+)\//.exec(new URL(page.url()).pathname)?.[1];
    const { slug } = await createTeamOrgAndOpenHome(page);
    await openOrganizationSwitcher(page);
    await expect(page.getByTestId(`identity-workspace-${slug}`)).toHaveAttribute(
      'aria-current',
      'true',
    );
    await expect(page.getByTestId(`identity-workspace-${first ?? ''}`)).toBeVisible();
    await expect(
      page.getByTestId(`identity-workspace-${first ?? ''}`),
    ).not.toHaveAttribute('aria-current');
    await page.keyboard.press('Escape');
  });
});
