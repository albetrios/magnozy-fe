import { expect, test } from '@playwright/test';

import {
  navigateInApp,
  registerNewUserAndGoToDashboard,
} from '@/tests/utils/e2e-auth.ts';
import { expectLoginFormReady, gotoApp } from '@/tests/utils/e2e-hybrid.ts';
import { verifyDatabaseConnection } from '@/tests/utils/e2e-session.ts';

/**
 * The workspace invitation page (`/invite/$invitationId?token=`, D10 — the old
 * `/accept-invite/$invitationId` redirects here with its token). Public: a guest sees the
 * card, not a bounce. An unknown id, or no token, reads as "Invitation revoked" (D10).
 */
test.describe('Workspace invitation', () => {
  test('the old accept-invite link opens the invitation card, token scrubbed from the URL', async ({
    page,
  }) => {
    await gotoApp(page, '/accept-invite/inv_expired?token=tok_e2e_guest');

    await expect(page).toHaveURL(/\/invite\/inv_expired/, { timeout: 10000 });
    await expect(page.getByTestId('accept-invite-page')).toBeVisible({ timeout: 15000 });
    // The single-use token never stays in the address bar.
    await expect.poll(() => page.url()).not.toContain('tok_e2e_guest');

    // magnozy-be does not know the invitation: the card says it was withdrawn.
    const card = page.getByTestId('accept-invite-card');
    await expect(card).toHaveAttribute('data-view', 'revoked', { timeout: 15000 });
    await expect(
      page.getByRole('heading', { level: 1, name: 'Invitation revoked' }),
    ).toBeVisible();

    // Its one action goes back to sign-in.
    const back = page.getByTestId('accept-invite-primary');
    await expect(back).toHaveAttribute('href', '/login');
    await back.click();
    await expect(page).toHaveURL(/\/login/);
    await expectLoginFormReady(page);
  });

  test('a link without its token reads as revoked', async ({ page }) => {
    await gotoApp(page, '/invite/inv_notoken');
    await expect(page.getByTestId('accept-invite-card')).toHaveAttribute(
      'data-view',
      'revoked',
      { timeout: 15000 },
    );
  });

  test('malformed invitation id in URL shows 404', async ({ page }) => {
    await gotoApp(page, '/invite/not-a-valid-invitation-id');
    await expect(page.getByTestId('not-found-page')).toBeVisible({ timeout: 10000 });
  });

  test('an invitation URL without an id falls through to 404', async ({ page }) => {
    // The route is /invite/$invitationId — a bare /invite has no match and lands on the
    // splat 404.
    await gotoApp(page, '/invite');
    await expect(page.getByTestId('not-found-page')).toBeVisible({ timeout: 10000 });
  });

  test('a signed-in user with an unusable invite gets the revoked card and a way back', async ({
    page,
  }) => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (mail_outbox)',
    );
    await registerNewUserAndGoToDashboard(page);

    await navigateInApp(page, '/invite/inv_expired?token=tok_e2e_signed_in');
    await expect(page.getByTestId('accept-invite-page')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('accept-invite-card')).toHaveAttribute(
      'data-view',
      'revoked',
      { timeout: 15000 },
    );

    // The way back is a real anchor (hybrid: testid + role).
    await expect(page.getByTestId('accept-invite-primary')).toHaveAttribute(
      'href',
      '/login',
    );
    await expect(page.getByRole('link', { name: /back to sign in/i })).toBeVisible();
  });
});
