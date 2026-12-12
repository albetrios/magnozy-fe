import type { APIRequestContext } from '@playwright/test';
import { expect, test } from '@playwright/test';

import {
  createTeamOrgAndOpenDashboard,
  registerNewUserAndGoToDashboard,
} from '@/tests/utils/e2e-auth.ts';
import { byTestId, openAccountMenu, openSettingsHash } from '@/tests/utils/e2e-hybrid.ts';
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
      'DATABASE_URL must reach meepzo-be Postgres (auth.mail_outbox)',
    );
  });

  test('renaming the organization updates the switcher without a slug change', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    await registerNewUserAndGoToDashboard(page);
    const { slug } = await createTeamOrgAndOpenDashboard(page);

    // The switcher is what this test reads the new name from: the Account menu's
    // "Switch workspace" row, which names the active workspace once there are two.
    await openAccountMenu(page);
    const switcher = page.getByTestId('organization-switcher-trigger');
    const switcherShown = await switcher
      .waitFor({ state: 'visible', timeout: 10_000 })
      .then(() => true)
      .catch(() => false);
    test.skip(!switcherShown, 'one workspace only — the Account menu shows no switcher');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('account-menu')).toHaveCount(0);

    await openSettingsHash(page, 'organization', 'general');
    await expect(page.getByTestId('settings-section-org-general')).toBeVisible({
      timeout: 10_000,
    });

    const renamed = `Renamed ${slug.slice(-5)}`;
    await page.getByTestId('org-name').fill(renamed);
    await page.getByTestId('org-general-save').click();

    // The slug is immutable from this panel; the URL must keep it.
    await expect(page).toHaveURL(new RegExp(`/organization/${slug}/`));
    // Leave once the save has landed — an Escape while it is in flight meets the
    // form still dirty and asks "Discard unsaved changes?".
    await expect(
      page.getByTestId('app-toast').filter({ hasText: 'Organization updated' }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('org-general-save')).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('settings-modal')).toHaveCount(0);
    await openAccountMenu(page);
    await expect(page.getByTestId('organization-switcher-trigger')).toContainText(
      renamed,
      {
        timeout: 15_000,
      },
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
    const { slug } = await createTeamOrgAndOpenDashboard(page);

    await page.goto(`/organization/${slug}/suspended`);

    // Sent back to the organization's home, which lands its owner on the Dashboard.
    await expect(page).toHaveURL(new RegExp(`/organization/${slug}/dashboard`), {
      timeout: 15_000,
    });
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 15_000 });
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
      const { slug } = await createTeamOrgAndOpenDashboard(page);
      // A new organization's Free plan holds only the owner's seat: give it room to invite.
      await grantInvitableSeats(slug);

      // Invite through Settings › Members — the members surface.
      await openSettingsHash(page, 'organization', 'members');
      await byTestId(page, 'invite-member-open').click();
      await expect(page.getByTestId('invite-member-dialog')).toBeVisible({
        timeout: 10_000,
      });
      await byTestId(page, 'invite-member-email').fill(inviteeEmail);
      // A new organization has no Member or Viewer role to preselect: pick one, as a person must.
      await byTestId(page, 'invite-member-role').click();
      await page
        .getByTestId('invite-member-role-panel')
        .locator('[data-testid^="invite-member-role-option-"]')
        .first()
        .click();
      const invite = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/tenancy/organization/memberships'),
        { timeout: 15_000 },
      );
      await byTestId(page, 'invite-member-submit').click();
      const invited = await invite;
      expect(invited.status()).toBe(200);
      const members = page.getByTestId('members-list');
      await expect(members.getByText(inviteeEmail)).toBeVisible({ timeout: 15_000 });

      // Accept via API as the invitee. The invite answers one line per address: its membership
      // id, and the raw token where meepzo-be echoes it (elsewhere it is read from the email).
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
          // docs/routes.txt); without one meepzo-be answers 422.
          headers: bearerHeaders(invitee.accessToken, true),
          data: { token: invitationToken },
        },
      );
      expect(accept.ok(), `accept failed: ${accept.status()}`).toBe(true);

      // Owner promotes the member to Admin from the row's menu — on the roster read after the
      // accept (a fresh read, so the write carries the row's current `updated_at`).
      await page.reload();
      await expect(page.getByTestId('settings-organization-members')).toBeVisible({
        timeout: 15_000,
      });
      const actions = byTestId(page, `member-actions-${membershipId}`);
      await actions.click();
      await page.getByRole('menuitemradio', { name: /^Admin$/ }).click();
      await expect(members.getByText(/admin/i).first()).toBeVisible({ timeout: 15_000 });

      // And removes them, through the shared confirm. Wait for the role menu to finish closing
      // first: a click on the trigger while it is still closing toggles the menu shut again.
      await expect(page.getByRole('menu')).toHaveCount(0);
      await actions.click();
      await byTestId(page, `member-remove-${membershipId}`).click();
      await page.getByTestId('confirm-accept').click({ timeout: 10_000 });
      await expect(members.getByText(inviteeEmail)).toHaveCount(0, { timeout: 15_000 });
    } finally {
      await inviteeApi?.dispose();
    }
  });
});
