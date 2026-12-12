import { expect, type Page, test } from '@playwright/test';

import { organizationClaimOf } from '@/shared/auth/token.ts';
import {
  createTeamOrgAndOpenDashboard,
  openOrganizationSwitcher,
  registerNewUserAndGoToDashboard,
  selectOrganizationInSwitcher,
} from '@/tests/utils/e2e-auth.ts';
import { openSettingsHash } from '@/tests/utils/e2e-hybrid.ts';
import { verifyDatabaseConnection } from '@/tests/utils/e2e-session.ts';

/**
 * Organization switching through the section-bar shell's Account menu — its
 * "Switch workspace" row, shown once the member belongs to two or more workspaces.
 * Team ↔ team is the organization case; personal ↔ team runs only where the deployment
 * still has personal workspaces.
 */

/** Waits for a switcher option to show — the submenu animates in. */
async function optionShown(page: Page, slug: string): Promise<boolean> {
  return page
    .getByTestId(`organization-switcher-option-${slug}`)
    .waitFor({ state: 'visible', timeout: 5_000 })
    .then(() => true)
    .catch(() => false);
}

test.describe('Organization switching (Account menu › Switch workspace)', () => {
  test.beforeEach(async () => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach meepzo-be Postgres (auth.mail_outbox)',
    );
  });

  test('switch workspace moves between two organizations', async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
    const first = await createTeamOrgAndOpenDashboard(page);
    const second = await createTeamOrgAndOpenDashboard(page);

    await selectOrganizationInSwitcher(page, first.slug);
    // Landed: the Dashboard of the organization switched to — and the menu is gone.
    await expect(page).toHaveURL(new RegExp(`/organization/${first.slug}/dashboard`), {
      timeout: 15000,
    });
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('account-menu')).toHaveCount(0);

    await selectOrganizationInSwitcher(page, second.slug);
    await expect(page).toHaveURL(new RegExp(`/organization/${second.slug}/dashboard`), {
      timeout: 15000,
    });
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 15000 });
  });

  /*
   * meepzo-be keeps one live access token per session, scoped to the organization the session was last
   * switched to. A second tab opening another organization retires the first tab's token; the first
   * tab's refresh then answers with a token for the OTHER organization. Carried, it would read and
   * write that organization's records under this tab's screen — so the tab switches back first.
   */
  test('a tab keeps its own organization when another tab moves the session', async ({
    page,
    context,
  }) => {
    await registerNewUserAndGoToDashboard(page);
    const first = await createTeamOrgAndOpenDashboard(page);
    const second = await createTeamOrgAndOpenDashboard(page);
    await selectOrganizationInSwitcher(page, first.slug);
    await expect(page).toHaveURL(new RegExp(`/organization/${first.slug}/dashboard`), {
      timeout: 15000,
    });
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 15000 });

    // Tab two opens the second organization: its switch moves the session to it.
    const otherTab = await context.newPage();
    await otherTab.goto(`/organization/${second.slug}/dashboard`);
    await expect(otherTab.getByTestId('dashboard-page')).toBeVisible({ timeout: 20000 });

    // Tab one carries on in the first organization. Its dashboard sends nothing, so a fresh load
    // is what reads the session: the refresh answers for the second organization (tab two moved
    // it), and tab one switches back to its own first.
    const switchBack = page.waitForRequest(
      (request) =>
        request.method() === 'POST' &&
        request.url().includes('/auth/switch-to-organization'),
      { timeout: 20000 },
    );
    await page.reload();
    const { organization_id: ownOrganization } = (await switchBack).postDataJSON() as {
      organization_id: string;
    };
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 20000 });

    // From then on every organization request tab one sends names its own organization.
    const claims: string[] = [];
    page.on('request', (request) => {
      const authorization = request.headers().authorization;
      const url = request.url();
      if (!(authorization && url.includes('/api/v1/')) || url.includes('/api/v1/auth/'))
        return;
      claims.push(
        organizationClaimOf(authorization.replace(/^Bearer\s+/i, '')) ?? 'none',
      );
    });
    await openSettingsHash(page, 'organization', 'members');
    await expect(page.getByTestId('settings-organization-members')).toBeVisible({
      timeout: 15000,
    });
    await expect.poll(() => claims.length, { timeout: 10000 }).toBeGreaterThan(0);
    expect(claims.filter((claim) => claim !== ownOrganization)).toEqual([]);
    await expect(page).toHaveURL(new RegExp(`/organization/${first.slug}/`));
    await otherTab.close();
  });

  test('switcher moves between the personal workspace and a team', async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
    const team = await createTeamOrgAndOpenDashboard(page);

    await openOrganizationSwitcher(page);
    test.skip(
      !(await optionShown(page, 'personal')),
      'personal workspaces are off on this deployment',
    );
    // A personal workspace has no organization: it lands on the picker, whose
    // list leads back into one.
    await page.getByTestId('organization-switcher-option-personal').click();
    await expect(page).toHaveURL(/\/organization(?:[?#]|$)/, { timeout: 15000 });
    await expect(page.getByTestId('organization-page')).toBeVisible({ timeout: 15000 });

    await page.getByTestId(`organization-picker-option-${team.slug}`).click();
    await expect(page).toHaveURL(new RegExp(`/organization/${team.slug}/dashboard`), {
      timeout: 15000,
    });
    await expect(page.getByTestId('dashboard-page')).toBeVisible({ timeout: 15000 });
  });
});
