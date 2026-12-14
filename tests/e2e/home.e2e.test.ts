import { expect, test } from '@playwright/test';

import { APP_ROOMS, expectRoomReady, openRoomFromShell } from '@/tests/utils/e2e-app.ts';
import {
  navigateInApp,
  registerNewUserAndGoToDashboard,
} from '@/tests/utils/e2e-auth.ts';
import {
  byTestId,
  expectAppHeaderReady,
  openAccountMenu,
} from '@/tests/utils/e2e-hybrid.ts';

/**
 * The organization home: a member lands on Automations (D69 — the Dashboard is retired) inside
 * the organization shell, and the shell around it works.
 */
test.describe('Organization home', () => {
  test.beforeEach(async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
  });

  test(
    'lands on Automations, with one page heading',
    { tag: '@smoke' },
    async ({ page }) => {
      // Its URL, its page root and — the a11y guard — one named h1.
      await expectRoomReady(page, 'automations');
    },
  );

  test('the old Dashboard and bare workspace URLs land on Automations', async ({
    page,
  }) => {
    const slug = new URL(page.url()).pathname.split('/')[2] ?? '';
    await navigateInApp(page, `/organization/${slug}/dashboard`);
    await expectRoomReady(page, 'automations');
    await navigateInApp(page, `/organization/${slug}`);
    await expectRoomReady(page, 'automations');
  });

  test('header elements are visible (hybrid)', async ({ page }) => {
    await expectAppHeaderReady(page);
  });

  test('the top bar carries the four sections', async ({ page }) => {
    // The organization shell has no sidebar: one top bar, its "Main" nav holding the four
    // sections (KICKOFF §3.2).
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav).toBeVisible();
    for (const room of APP_ROOMS) {
      await expect(nav.getByTestId(`nav-${room}`)).toBeVisible();
    }
    await openRoomFromShell(page, 'inbox');
    await openRoomFromShell(page, 'automations');
  });

  test('Profile in the You menu opens the settings modal over Automations', async ({
    page,
  }) => {
    await openAccountMenu(page);
    await byTestId(page, 'user-menu-settings').click();
    await expect(page.getByTestId('settings-modal')).toBeVisible();
    await expect(page).toHaveURL(/#settings\/account\/profile$/);
    // Automations stays mounted behind the modal.
    await expect(page.getByTestId('automations-page')).toBeAttached();

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('settings-modal')).not.toBeVisible();
    await expect(page).not.toHaveURL(/#settings/);
  });

  test('the You menu exposes Profile and Sign out', async ({ page }) => {
    await openAccountMenu(page);
    await expect(page.getByTestId('user-menu-settings')).toBeVisible();
    await expect(page.getByTestId('logout-button')).toBeVisible();
    await expect(page.getByRole('menuitem', { name: /^sign out$/i })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('account-menu')).toBeHidden();
  });
});

/**
 * Console hygiene — kept out of the main describe so the listener is attached
 * before Automations ever mounts (its beforeEach navigation happens first, and a hard
 * reload drops the in-memory access token).
 */
test.describe('Organization home console hygiene', () => {
  test('mounts without React state-update warnings', async ({ page }) => {
    // Broad canary for render-phase state updates on the landing — the class of
    // bug a race makes intermittent, so it guards the class, not one instance.
    const reactWarnings: string[] = [];
    page.on('console', (message) => {
      if (message.type() !== 'error' && message.type() !== 'warning') return;
      const text = message.text();
      if (/Cannot update a component|setState.*while rendering/i.test(text)) {
        reactWarnings.push(text.slice(0, 200));
      }
    });

    await registerNewUserAndGoToDashboard(page);
    await expect(page.getByTestId('automations-page')).toBeVisible();
    // Let the landing's first queries settle and the page paint.
    await page.waitForTimeout(2000);

    expect(reactWarnings).toEqual([]);
  });
});
