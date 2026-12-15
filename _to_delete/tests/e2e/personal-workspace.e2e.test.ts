/*
 * Moved out of tests/e2e/billing.e2e.test.ts and tests/e2e/edge-cases.e2e.test.ts (launch L55).
 *
 * Both tests stand a new user on their PERSONAL workspace, over the workspace picker. In the
 * launch flow that state cannot be reached: an account with no team workspace is held on the
 * onboarding card (requireProvisionedWorkspace; onboarding always makes a team workspace, L18),
 * even with onboarding stamped complete through the API, and the identity menu lists no
 * personal workspace (D28). Parked for deletion, not deleted (repo rule); not run, not
 * type-checked (_to_delete is outside tsconfig, eslint and knip).
 */
import { expect, type Page, test } from '@playwright/test';

// openPlanPicker: copy of the private helper in tests/e2e/billing.e2e.test.ts
import {
  authenticateViaEmailCode,
  completeOnboardingWizard,
  navigateInApp,
} from '@/tests/utils/e2e-auth.ts';
import { probeLiveDeployment } from '@/tests/utils/e2e-deployment-mode.ts';
import { openSettingsHash } from '@/tests/utils/e2e-hybrid.ts';

/**
 * A new user who stays on their personal workspace, standing on the workspace picker
 * (`/workspaces`): a personal workspace has no team pages (D44, D61), so the picker — and
 * Settings over it — is all it reaches. Skips, by the live deployment's own flag, where
 * personal workspaces are off: the identity menu then never lists one (D28) and onboarding
 * always makes a team workspace.
 */
async function registerNewUserOnPersonalWorkspace(page: Page): Promise<void> {
  const { accessToken } = await authenticateViaEmailCode(page);
  const { flags } = await probeLiveDeployment(page.request, accessToken);
  test.skip(
    !flags.personalOrganizations,
    'personal workspaces are off on this magnozy-be (the deployment flag)',
  );
  await navigateInApp(page, '/');
  await expect(page).toHaveURL(new RegExp(`/onboarding|${LANDED_URL.source}`), {
    timeout: 15000,
  });
  if (page.url().includes('/onboarding')) {
    await completeOnboardingWizard(page);
  }
  expect(new URL(page.url()).pathname, 'a personal workspace lands on the picker').toBe(
    '/workspaces',
  );
  await expect(page.getByTestId('organization-page')).toBeVisible({ timeout: 15000 });
}

test.describe('Personal workspace (unreachable in the launch flow)', () => {
  test('a personal account cannot manage billing (team-gated)', async ({ page }) => {
    // A personal workspace reaches Settings over the organization picker (D44).
    await registerNewUserOnPersonalWorkspace(page);

    await openSettingsHash(page, 'organization', 'billing');
    await expect(page.getByTestId('settings-account-billing')).toBeVisible({
      timeout: 15000,
    });

    // Plan-management controls are team-only — never exposed to a personal account.
    await expect(page.getByTestId('billing-adjust-plan')).toHaveText('View plans');
    await expect(page.getByTestId('billing-cancellation-card')).toHaveCount(0);
    // Comparing is reading: the picker opens, with prices and no moves.
    const picker = await openPlanPicker(page);
    await expect(picker.getByTestId('plan-options')).toBeVisible();
    await expect(picker.getByTestId(/^plan-pln_/)).toHaveCount(0);
    await expect(page.getByTestId('billing-cycle-toggle')).toHaveCount(0);
  });

  test('organization members hash on personal workspace falls back to profile', async ({
    page,
  }) => {
    // A personal workspace reaches Settings over the organization picker (D44).
    await registerNewUserOnPersonalWorkspace(page);
    await page.evaluate(() => {
      window.location.hash = '#settings/organization/members';
    });
    await expect(page.getByTestId('settings-modal')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('settings-section-profile')).toBeVisible({
      timeout: 10000,
    });
  });
});
