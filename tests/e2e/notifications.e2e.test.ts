import { expect, test } from '@playwright/test';

import {
  establishSessionInPage,
  navigateInApp,
  registerNewUserAndGoToDashboard,
} from '@/tests/utils/e2e-auth.ts';
import { gotoApp, openNotificationCenter } from '@/tests/utils/e2e-hybrid.ts';
import { expectMailTo, seedUnreadNotification } from '@/tests/utils/e2e-notifications.ts';
import {
  createSessionViaEmailCode,
  uniqueE2eEmail,
  verifyDatabaseConnection,
} from '@/tests/utils/e2e-session.ts';
import { bearerHeaders, createTeamInvitation } from '@/tests/utils/e2e-tenancy.ts';

const API = '/api/v1';

/**
 * A declined invitation, made the way magnozy-be makes one: an organization's owner invites
 * someone (`createTeamInvitation` grants the seat first) and they decline. magnozy-be offers every
 * notification kind by email only (IN_APP off, `NOTIFICATION_KINDS`), so the owner is told by
 * email and the bell stays at zero. The inbox itself is then driven by an unread item written
 * the way magnozy-be's notification seed writes one (`seedUnreadNotification`).
 */
test.describe('Notifications (a declined invitation)', () => {
  test('the owner is mailed the decline; an unread item is counted on the bell and listed', async ({
    page,
    playwright,
  }) => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (mail_outbox)',
    );
    const api = await playwright.request.newContext({ baseURL: 'http://localhost:3000' });
    try {
      const owner = await createSessionViaEmailCode(api);
      const inviteeEmail = uniqueE2eEmail('declines');
      const { invitationId, orgSlug, teamToken } = await createTeamInvitation(
        api,
        owner.accessToken,
        inviteeEmail,
      );
      const invitee = await createSessionViaEmailCode(api, inviteeEmail);
      const declined = await api.post(
        `${API}/tenancy/membership-invitations/${invitationId}/decline`,
        { headers: bearerHeaders(invitee.accessToken, true) },
      );
      expect(declined.status()).toBe(200);
      await expectMailTo(owner.email, 'Invitation declined');

      // The owner is signed in already (above): the page takes that session. A second email-code
      // sign-in within a minute would get no new code (magnozy-be's per-address resend cooldown).
      await gotoApp(page, '/login');
      await establishSessionInPage(page, teamToken);
      await navigateInApp(page, `/organization/${orgSlug}`);
      await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 20_000 });
      // Email only: nothing unread on the bell.
      await expect(page.getByTestId('notification-bell')).toBeVisible();
      await expect(page.getByTestId('notification-badge')).toHaveCount(0);

      // One unread item: the bell before You carries its count (D2), and says so. magnozy-be
      // caches the unread count (Redis, per user) and a row written in SQL does not clear it:
      // mark-all-read (nothing to mark) clears it first, as any real write would.
      const cleared = await api.post(`${API}/notify/notifications/mark-all-read`, {
        headers: bearerHeaders(teamToken, true),
      });
      expect(cleared.ok(), `mark-all-read ${cleared.status()}`).toBe(true);
      await seedUnreadNotification(owner.email, orgSlug, {
        title: `${inviteeEmail} declined your invitation`,
        message: 'They will not join the workspace.',
      });
      // The page holds the API session in memory only (no refresh cookie), so it is handed in
      // again rather than reloaded: a reload would land on /login.
      await gotoApp(page, '/login');
      await establishSessionInPage(page, teamToken);
      await navigateInApp(page, `/organization/${orgSlug}`);
      await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId('notification-badge')).toHaveText('1', {
        timeout: 20_000,
      });
      await expect(
        page.getByRole('button', { name: 'Notifications, 1 unread' }),
      ).toBeVisible();

      await openNotificationCenter(page);
      const list = page.getByTestId('notifications-list');
      await expect(list).toBeVisible({ timeout: 15_000 });
      await expect(list.getByRole('listitem')).toHaveCount(1);
      await expect(list).toContainText(`${inviteeEmail} declined your invitation`);
    } finally {
      await api.dispose();
    }
  });
});

test.describe('Notification center (empty inbox)', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (mail_outbox)',
    );
    await registerNewUserAndGoToDashboard(page);
  });

  test('a fresh account shows the empty-inbox state with mark-all hidden', async ({
    page,
  }) => {
    // No unread items → no count on the bell, and its name says none.
    await expect(page.getByTestId('notification-bell')).toBeVisible();
    await expect(page.getByTestId('notification-badge')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^notifications$/i })).toBeVisible();
    await openNotificationCenter(page);
    const popover = page.getByTestId('notification-popover');
    await expect(popover).toBeVisible();
    await expect(popover.getByTestId('empty-state')).toBeVisible();
    // MarkAllReadButton renders null when the inbox is empty (hidden entirely,
    // not merely disabled) — assert absence to match that contract.
    await expect(page.getByTestId('notification-mark-all')).toHaveCount(0);
    // The settings-link footer only renders when there ARE items, so it is
    // absent on an empty inbox.
    await expect(page.getByTestId('notification-settings-link')).toHaveCount(0);
  });

  test('the empty notification center closes on Escape', async ({ page }) => {
    await openNotificationCenter(page);

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('notification-popover')).not.toBeVisible();
  });
});
