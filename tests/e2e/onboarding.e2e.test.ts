import { expect, test } from '@playwright/test';

import {
  completeOnboardingWizard,
  loginViaEmailCodeUI,
  registerNewUserAndGoToDashboard,
} from '@/tests/utils/e2e-auth.ts';
import { byTestId, clickTestId, fillTestId } from '@/tests/utils/e2e-hybrid.ts';

/**
 * Onboarding (L18): one card, four steps — Connect Instagram → Your workspace → Goal → First
 * automation — then the new workspace's Automations home (D69).
 */
test.describe('Onboarding', () => {
  test('redirects unauthenticated visitors to login', async ({ page }) => {
    await page.goto('/onboarding');
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
  });

  test('a new user signs in and walks the card to their workspace', async ({ page }) => {
    await loginViaEmailCodeUI(page);
    await expect(page).toHaveURL(/\/onboarding/);
    await expect(page.getByTestId('onboarding-page')).toBeVisible({ timeout: 15000 });
    // a11y guard: the card's progress bar is visible (screen readers read the step kicker).
    await expect(byTestId(page, 'onboarding-progress')).toBeVisible();

    // Step 1 — Connect Instagram: the CTA is there; Skip moves on without an account.
    await expect(byTestId(page, 'onboarding-connect-cta')).toBeVisible();
    await clickTestId(page, 'onboarding-skip');

    // Step 2 — Your workspace: rename it with the pencil, then Continue creates it.
    const workspaceName = `Launch E2E ${Date.now().toString(36)}`;
    await clickTestId(page, 'onboarding-workspace-rename');
    await fillTestId(page, 'onboarding-workspace-input', workspaceName);
    await clickTestId(page, 'onboarding-workspace-save');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(workspaceName);
    await clickTestId(page, 'onboarding-continue');

    // Step 3 — Goal: Continue stays inert until a goal is checked.
    const goal = byTestId(page, 'onboarding-goal-sell');
    await expect(goal).toBeVisible({ timeout: 15000 });
    await expect(byTestId(page, 'onboarding-continue')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expect(page.getByRole('radiogroup')).toBeVisible();
    await goal.click();
    await expect(goal).toBeChecked();
    await expect(byTestId(page, 'onboarding-continue')).toHaveAttribute(
      'aria-disabled',
      'false',
    );
    await clickTestId(page, 'onboarding-continue');

    // Step 4 — First automation: the sell reply promises a link, so it is asked for. Skip for now lands on the workspace's Automations.
    await expect(byTestId(page, 'onboarding-add-link')).toBeVisible();
    await expect(page.getByTestId('onboarding-go-live')).toHaveCount(0);
    await clickTestId(page, 'onboarding-skip-final');
    await expect(page).toHaveURL(/\/organization\/[^/?#]+\/automations(?:[?#]|$)/, {
      timeout: 20000,
    });
    await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });

    // The shell names the new workspace, and the coach-mark tour starts at it.
    await expect(byTestId(page, 'identity-button')).toContainText(workspaceName);
    const coachMark = page.getByTestId('coach-mark');
    await expect(coachMark).toBeVisible({ timeout: 10000 });
    await expect(coachMark.getByRole('button', { name: /skip tour/i })).toBeVisible();
    await clickTestId(page, 'coach-mark-skip');
    await expect(coachMark).toBeHidden();
  });

  test('redirects provisioned users away from onboarding', async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
    await expect(page.getByTestId('automations-page')).toBeVisible();

    await page.goto('/onboarding');
    await expect(page).not.toHaveURL(/\/onboarding/, { timeout: 10000 });
  });

  test('Back on the workspace step returns to Connect', async ({ page }) => {
    await loginViaEmailCodeUI(page);
    await expect(page.getByTestId('onboarding-page')).toBeVisible({ timeout: 15000 });
    await clickTestId(page, 'onboarding-skip');
    await expect(byTestId(page, 'onboarding-workspace-rename')).toBeVisible();
    await clickTestId(page, 'onboarding-back');
    await expect(byTestId(page, 'onboarding-connect-cta')).toBeVisible();
    // The card still finishes from there.
    await completeOnboardingWizard(page);
    await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });
  });

  test('the first connect is asked for the new workspace, which keeps the name chosen after it', async ({
    page,
  }) => {
    // magnozy-be answers for real (403 when the workspace is not switched on yet, #27); the browser
    // then stays here instead of leaving for Meta's login.
    let answered: number | undefined;
    await page.route('**/channel-connections/meta/start', async (route) => {
      answered = (await route.fetch()).status();
      await route.fulfill({
        status: 503,
        json: { error: { detail: 'Held by the test' } },
      });
    });
    await loginViaEmailCodeUI(page);
    await expect(page.getByTestId('onboarding-page')).toBeVisible({ timeout: 15000 });
    await clickTestId(page, 'onboarding-connect-cta');
    await expect.poll(() => answered, { timeout: 15000 }).toBeDefined();
    expect(answered).not.toBe(403);

    // The team exists by now under its first name: the one chosen here is saved (#30).
    await page.goto('/onboarding');
    await clickTestId(page, 'onboarding-skip');
    const workspaceName = `Riya Bakery ${Date.now().toString(36)}`;
    await clickTestId(page, 'onboarding-workspace-rename');
    await fillTestId(page, 'onboarding-workspace-input', workspaceName);
    await clickTestId(page, 'onboarding-workspace-save');
    const renamed = page.waitForResponse(
      (response) =>
        response.request().method() === 'PATCH' &&
        response.url().endsWith('/tenancy/organization'),
    );
    await clickTestId(page, 'onboarding-continue');
    expect((await renamed).ok()).toBe(true);
    await expect(byTestId(page, 'onboarding-goal-sell')).toBeVisible({ timeout: 15000 });
    await page.getByTestId('onboarding-goal-sell').click();
    await clickTestId(page, 'onboarding-continue');
    await clickTestId(page, 'onboarding-skip-final');
    await expect(byTestId(page, 'identity-button')).toContainText(workspaceName, {
      timeout: 20000,
    });
  });
});
