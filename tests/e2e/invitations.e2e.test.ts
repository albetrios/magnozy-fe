import { type APIRequestContext, expect, type Page, test } from '@playwright/test';

import { openNewOrganization } from '@/tests/utils/e2e-app.ts';
import {
  completeOnboardingWizard,
  loginViaEmailCodeUI,
  openOrganizationSwitcher,
} from '@/tests/utils/e2e-auth.ts';
import { byTestId, clickTestId } from '@/tests/utils/e2e-hybrid.ts';
import { expectMailTo } from '@/tests/utils/e2e-notifications.ts';
import {
  createSessionViaEmailCode,
  uniqueE2eEmail,
  verifyDatabaseConnection,
} from '@/tests/utils/e2e-session.ts';
import { createTeamInvitation } from '@/tests/utils/e2e-tenancy.ts';

/*
 * Invitations for the person signing in: someone invited into an organization who
 * has none sees their invitations instead of "create an organization" and accepts or declines them in the
 * app, without the emailed link; someone already in an organization lands as usual, with the invitation
 * counted on the identity button and listed in its menu.
 *
 * Every invitation comes from an organization a spec opens for the purpose. A new organization's Free plan holds
 * one seat, its owner's, so `createTeamInvitation` first grants the organization seats
 * (`grantInvitableSeats`); a `409 seat_limit_reached` after that fails the test.
 *
 * Local only: it needs magnozy-be on :3000 with team organizations on, and DATABASE_URL for the
 * sign-in codes.
 */

/** A new organization's owner invites `inviteeEmail`. */
async function inviteFromNewOrganization(
  api: APIRequestContext,
  inviteeEmail: string,
): Promise<{
  invitationId: string;
  orgSlug: string;
  orgName: string;
  inviterEmail: string;
}> {
  const owner = await createSessionViaEmailCode(api);
  const ownerToken = owner.accessToken;
  const { invitationId, orgSlug, orgName } = await createTeamInvitation(
    api,
    ownerToken,
    inviteeEmail,
  );
  return { invitationId, orgSlug, orgName, inviterEmail: owner.email };
}

/** Signs `email` in through the sign-in form and expects the invitations picker. */
async function signInToInvitations(
  page: Page,
  email: string,
  invitationId: string,
): Promise<void> {
  await loginViaEmailCodeUI(page, email);
  await expect(page).toHaveURL(/\/workspaces(?:[?#]|$)/);
  await expect(page.getByTestId('organization-page')).toBeVisible();
  // a11y guard: the screen names itself as the invitations, not "Select organization".
  await expect(page.getByRole('heading', { level: 1, name: /invited/i })).toBeVisible();
  await expect(
    page.getByTestId(`organization-picker-invitation-${invitationId}`),
  ).toBeVisible();
}

test.describe('Invitations for the person signing in', () => {
  let api: APIRequestContext;

  test.beforeEach(async ({ playwright }) => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (auth.mail_outbox)',
    );
    api = await playwright.request.newContext({ baseURL: 'http://localhost:3000' });
  });

  test.afterEach(async () => {
    await api?.dispose();
  });

  test('someone invited into no organization accepts in the app and lands in it', async ({
    page,
  }) => {
    const email = uniqueE2eEmail('invited');
    const invitation = await inviteFromNewOrganization(api, email);

    await signInToInvitations(page, email, invitation.invitationId);
    await clickTestId(
      page,
      `organization-picker-invitation-accept-${invitation.invitationId}`,
    );

    // The wizard shows the workspace they joined — never a new one of their own to name.
    await expect(page).toHaveURL(/\/onboarding/, { timeout: 20_000 });
    const { name } = await completeOnboardingWizard(page, { joined: true });
    expect(name).toBe(invitation.orgName);
    await expect(page).toHaveURL(new RegExp(`/organization/${invitation.orgSlug}/`), {
      timeout: 20_000,
    });
    await expect(page.getByTestId('app-layout')).toBeVisible();
  });

  test('declining asks first, tells the inviter and moves the person on', async ({
    page,
  }) => {
    const email = uniqueE2eEmail('declines');
    const invitation = await inviteFromNewOrganization(api, email);

    await signInToInvitations(page, email, invitation.invitationId);
    await clickTestId(
      page,
      `organization-picker-invitation-decline-${invitation.invitationId}`,
    );
    const dialog = page.getByTestId('organization-picker-decline-dialog');
    await expect(dialog).toBeVisible();
    // a11y guard: a confirmation, exposed as an alert dialog.
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await clickTestId(page, 'organization-picker-decline-confirm');

    // Nothing left to answer: on to onboarding, as anyone without an organization.
    await expect(page).toHaveURL(/\/onboarding/, { timeout: 20_000 });

    // magnozy-be tells the inviter by email (every notification kind is email only).
    await expectMailTo(invitation.inviterEmail, 'Invitation declined');
  });

  test('someone already in an organization lands there, with the invitation counted', async ({
    page,
  }) => {
    const email = uniqueE2eEmail('member-invited');
    const invitation = await inviteFromNewOrganization(api, email);

    const { slug } = await openNewOrganization(page, { email });
    await expect(page).toHaveURL(new RegExp(`/organization/${slug}/`));
    // The identity button carries a dot that says how many invitations wait.
    await expect(byTestId(page, 'identity-invitation-dot')).toHaveText('Invitations: 1');

    await openOrganizationSwitcher(page);
    const invited = byTestId(page, `identity-invitation-${invitation.invitationId}`);
    await expect(invited).toBeVisible();
    await invited.getByRole('menuitem', { name: 'View' }).click();

    // View opens the picker, where Accept and Decline live — under the usual heading.
    await expect(page).toHaveURL(/\/workspaces(?:[?#]|$)/, { timeout: 15_000 });
    await expect(
      page.getByTestId(`organization-picker-invitation-${invitation.invitationId}`),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 1, name: /invited/i }),
    ).not.toBeVisible();
  });
});
