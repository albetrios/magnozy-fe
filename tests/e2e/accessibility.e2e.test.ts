import AxeBuilder from '@axe-core/playwright';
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
  openSettingsHash,
  seedDarkMode,
} from '@/tests/utils/e2e-hybrid.ts';
import { verifyDatabaseConnection } from '@/tests/utils/e2e-session.ts';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

async function settleAnimations(page: Page) {
  await page.waitForTimeout(400);
}

test.describe('Accessibility', () => {
  test(
    'login page has no critical a11y violations',
    { tag: '@smoke' },
    async ({ page }) => {
      await gotoApp(page, '/login');
      await expectAuthScreenReady(page);
      await settleAnimations(page);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      const critical = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );

      expect(critical).toEqual([]);
    },
  );

  // Auth-light utility/error pages — reachable without a session, so they run
  // fast and deterministically. Each must be axe-clean at critical/serious.
  const utilityPages = [
    { path: '/some-nonexistent-page', testId: 'not-found-page', label: '404' },
    { path: '/invite/inv_e2ea11y', testId: 'accept-invite-page', label: 'invitation' },
    { path: '/login/two-factor', testId: 'mfa-page', label: 'MFA' },
  ] as const;

  for (const { path, testId, label } of utilityPages) {
    test(`${label} page has no critical a11y violations`, async ({ page }) => {
      await gotoApp(page, path);
      await expect(page.getByTestId(testId)).toBeVisible({ timeout: 5000 });
      await settleAnimations(page);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      const critical = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );

      expect(critical).toEqual([]);
    });
  }

  test(
    'Automations has no critical a11y violations',
    { tag: '@smoke' },
    async ({ page }) => {
      await registerNewUserAndGoToDashboard(page);
      await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });
      // Scan the loaded page, not the first load's in-place skeleton.
      await expect(page.getByTestId('automations-page')).not.toHaveAttribute(
        'aria-busy',
        {
          timeout: 15000,
        },
      );
      await settleAnimations(page);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .exclude('[data-slot="select-trigger"]')
        .analyze();

      const critical = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );

      expect(critical).toEqual([]);
    },
  );

  test(
    'accept-invite error state has no critical a11y violations',
    { tag: '@smoke' },
    async ({ page }) => {
      // The signed-in "revoked" card (an unknown invitation): scanned for a member.
      test.skip(
        !(await verifyDatabaseConnection()),
        'DATABASE_URL must reach magnozy-be Postgres (mail_outbox)',
      );
      await registerNewUserAndGoToDashboard(page);
      await navigateInApp(page, '/invite/inv_expired');
      await expect(page.getByTestId('accept-invite-card')).toHaveAttribute(
        'data-view',
        'revoked',
        { timeout: 10000 },
      );
      await settleAnimations(page);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      const critical = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );

      expect(critical).toEqual([]);
    },
  );

  test(
    'settings modal (account profile) has no critical a11y violations',
    { tag: '@smoke' },
    async ({ page }) => {
      await registerNewUserAndGoToDashboard(page);
      await openSettingsHash(page, 'account', 'profile');
      await expect(page.getByTestId('settings-section-profile')).toBeVisible({
        timeout: 10000,
      });
      await settleAnimations(page);

      // Scope to the dialog: the dimmed page behind the overlay legitimately
      // fails contrast checks and is not what this test certifies.
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .include('[role="dialog"]')
        .exclude('[data-slot="select-trigger"]')
        .analyze();

      const critical = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );

      expect(critical).toEqual([]);
    },
  );
});

/**
 * The serious and critical WCAG 2.1 AA violations on the page, or only inside `scope` —
 * each named by its rule and the elements it found, so a failure reads as the to-do list.
 * Select triggers are left out, as in the scans above.
 */
async function seriousViolations(page: Page, scope?: string) {
  let builder = new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .exclude('[data-slot="select-trigger"]');
  if (scope) builder = builder.include(scope);
  const results = await builder.analyze();
  return results.violations
    .filter((v) => v.impact === 'critical' || v.impact === 'serious')
    .map((v) => ({
      rule: v.id,
      elements: v.nodes.map(
        (node) => `${node.target.join(' ')} — ${node.html.slice(0, 160)}`,
      ),
    }));
}

// The organization shell the way a new owner meets it — header, Account menu, Automations —
// in light and in dark, the two schemes a member can choose.
for (const scheme of ['light', 'dark'] as const) {
  test.describe(`Accessibility — organization shell (${scheme})`, () => {
    test.use({ viewport: APP_VIEWPORTS.desktop });

    test.beforeEach(async ({ page }) => {
      test.skip(
        !(await verifyDatabaseConnection()),
        'DATABASE_URL must reach magnozy-be Postgres (auth.mail_outbox)',
      );
      if (scheme === 'dark') await seedDarkMode(page);
    });

    test(
      'Automations has no critical a11y violations',
      { tag: '@smoke' },
      async ({ page }) => {
        await openNewOrganization(page);
        if (scheme === 'dark')
          await expect(page.locator('html')).toHaveClass(DARK_HTML_CLASS);
        await expectRoomLoaded(page, 'automations');
        await settleAnimations(page);
        expect(await seriousViolations(page)).toEqual([]);
      },
    );
  });
}
