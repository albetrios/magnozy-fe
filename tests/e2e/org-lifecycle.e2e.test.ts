import type { APIRequestContext } from '@playwright/test';
import { expect, test } from '@playwright/test';

import {
  createTeamOrgAndOpenHome,
  registerNewUserAndGoToDashboard,
} from '@/tests/utils/e2e-auth.ts';
import { byTestId, openSettingsHash } from '@/tests/utils/e2e-hybrid.ts';
import {
  createSessionViaEmailCode,
  pollInvitationTokenFromMailOutbox,
  uniqueE2eEmail,
  verifyDatabaseConnection,
} from '@/tests/utils/e2e-session.ts';
import {
  bearerHeaders,
  grantInvitableSeats,
  invitedMembershipId,
  onlyPendingInvitationId,
} from '@/tests/utils/e2e-tenancy.ts';
import { echoedInvitationToken } from '@/tests/utils/e2e-verification-code.ts';

const HOST = 'http://localhost:3000';
const API = `${HOST}/api/v1`;

/**
 * Organization lifecycle edges beyond create/switch: rename, member role
 * change, and member removal — none had an E2E pin.
 */
test.describe('Organization lifecycle — rename, role change, removal', () => {
  test.beforeEach(async () => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (auth.mail_outbox)',
    );
  });

  test('renaming the organization updates the identity button without a slug change', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await registerNewUserAndGoToDashboard(page);
    const { slug } = await createTeamOrgAndOpenHome(page);

    // The identity button (top left) is what this test reads the name from.
    await expect(page.getByTestId('identity-button')).not.toContainText('Renamed');

    await openSettingsHash(page, 'organization', 'general');
    await expect(page.getByTestId('settings-section-org-general')).toBeVisible({
      timeout: 10_000,
    });

    const renamed = `Renamed ${slug.slice(-5)}`;
    await page.getByTestId('org-name').fill(renamed);
    await page.getByTestId('org-general-save').click();

    // The slug is immutable from this panel; the URL must keep it.
    await expect(page).toHaveURL((url) => url.href.includes(`/organization/${slug}/`));
    // Leave once the save has landed — an Escape while it is in flight meets the
    // form still dirty and asks "Discard unsaved changes?".
    await expect(
      page.getByTestId('app-toast').filter({ hasText: 'Workspace saved' }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('org-general-save')).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('settings-modal')).toHaveCount(0);
    await expect(page.getByTestId('identity-button')).toContainText(renamed, {
      timeout: 15_000,
    });
    await expect(page).toHaveURL((url) =>
      url.href.includes(`/organization/${slug}/automations`),
    );
  });

  test('an active organization cannot be talked into its own suspended page', async ({
    page,
  }) => {
    // Regression: `…/suspended` sits outside `requireOrgStatus` so a suspended
    // organization can render its blocked state without redirect-looping. That
    // exemption used to mean unguarded in BOTH directions — typing the URL told
    // the owner of a demonstrably active organization that it was suspended,
    // while every page one click away treated it as Active.
    test.setTimeout(150_000);
    await registerNewUserAndGoToDashboard(page);
    const { slug } = await createTeamOrgAndOpenHome(page);

    // The old `…/suspended` URL now redirects to `…/paused` (D10): try both.
    await page.goto(`/organization/${slug}/suspended`);
    await expect(page).toHaveURL(
      (url) => url.href.includes(`/organization/${slug}/automations`),
      {
        timeout: 15_000,
      },
    );
    await page.goto(`/organization/${slug}/paused`);

    // Sent back to the organization's home, which lands its owner on Automations.
    await expect(page).toHaveURL(
      (url) => url.href.includes(`/organization/${slug}/automations`),
      {
        timeout: 15_000,
      },
    );
    await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('suspended-page')).toHaveCount(0);
  });

  test('an invited member can be promoted and then removed by the owner', async ({
    page,
    playwright,
  }) => {
    test.setTimeout(180_000);
    const inviteeEmail = uniqueE2eEmail('lifecycle-invitee');
    let inviteeApi: APIRequestContext | undefined;

    try {
      await registerNewUserAndGoToDashboard(page);
      const { slug } = await createTeamOrgAndOpenHome(page);
      // A new organization's Free plan holds only the owner's seat: give it room to invite.
      await grantInvitableSeats(slug);

      // Invite through Settings › Members — the invite card on the members surface.
      await openSettingsHash(page, 'organization', 'members');
      await expect(page.getByTestId('members-invite')).toBeVisible({ timeout: 15_000 });
      await byTestId(page, 'members-invite-emails').fill(inviteeEmail);
      await byTestId(page, 'members-invite-role-viewer').click();
      const invite = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/tenancy/organization/memberships'),
        { timeout: 15_000 },
      );
      await byTestId(page, 'members-invite-send').click();
      const invited = await invite;
      expect(invited.status()).toBe(200);
      await expect(page.getByTestId('members-pending')).toContainText(inviteeEmail, {
        timeout: 15_000,
      });

      // Accept via API as the invitee. The invite answers one line per address: its membership
      // id, and the raw token where magnozy-be echoes it (elsewhere it is read from the email).
      // The invitation id is the invitee's one pending invitation.
      const membershipId = await invitedMembershipId(invited);
      const invitationToken =
        (await echoedInvitationToken(invited)) ??
        (await pollInvitationTokenFromMailOutbox(inviteeEmail));
      inviteeApi = await playwright.request.newContext({ baseURL: HOST });
      const invitee = await createSessionViaEmailCode(inviteeApi, inviteeEmail);
      const invitationId = await onlyPendingInvitationId(inviteeApi, invitee.accessToken);
      const accept = await inviteeApi.post(
        `${API}/tenancy/membership-invitations/${invitationId}/accept`,
        {
          // An accept is a write that requires its idempotency key (the `I` column of
          // docs/routes.txt); without one magnozy-be answers 422.
          headers: bearerHeaders(invitee.accessToken, true),
          data: { token: invitationToken },
        },
      );
      expect(accept.ok(), `accept failed: ${accept.status()}`).toBe(true);

      // Owner promotes the member to Admin with the row's role segment — on the roster read
      // after the accept (a fresh read, so the write carries the row's current `updated_at`).
      await page.reload();
      await expect(page.getByTestId('settings-section-org-members')).toBeVisible({
        timeout: 15_000,
      });
      const row = page.getByTestId('members-row').filter({ hasText: inviteeEmail });
      await expect(row).toHaveCount(1, { timeout: 15_000 });
      await expect(byTestId(page, `members-role-${membershipId}-viewer`)).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      const roleSaved = page.waitForResponse(
        (response) =>
          ['PATCH', 'PUT'].includes(response.request().method()) &&
          response.url().includes(`/memberships/${membershipId}`),
        { timeout: 15_000 },
      );
      await byTestId(page, `members-role-${membershipId}-admin`).click();
      expect((await roleSaved).ok(), 'the role change was saved').toBe(true);
      await expect(byTestId(page, `members-role-${membershipId}-admin`)).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      // Read back from magnozy-be: a fresh load shows Admin.
      await page.reload();
      await expect(page.getByTestId('settings-section-org-members')).toBeVisible({
        timeout: 15_000,
      });
      await expect(byTestId(page, `members-role-${membershipId}-admin`)).toHaveAttribute(
        'aria-pressed',
        'true',
        { timeout: 15_000 },
      );

      // And removes them, through the shared confirm.
      await byTestId(page, `members-remove-${membershipId}`).click();
      await expect(page.getByTestId('members-remove-confirm')).toBeVisible();
      await page.getByTestId('members-remove-confirm-confirm').click();
      await expect(row).toHaveCount(0, { timeout: 15_000 });
    } finally {
      await inviteeApi?.dispose();
    }
  });
});
