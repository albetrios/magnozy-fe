import { expect, type Page, test } from '@playwright/test';

import { organizationClaimOf } from '@/shared/auth/token.ts';
import {
  createTeamOrgAndOpenHome,
  openOrganizationSwitcher,
  registerNewUserAndGoToDashboard,
  selectOrganizationInSwitcher,
} from '@/tests/utils/e2e-auth.ts';
import { openSettingsHash } from '@/tests/utils/e2e-hybrid.ts';
import { verifyDatabaseConnection } from '@/tests/utils/e2e-session.ts';

/**
 * Organization switching through the identity menu (top left), which lists the member's other
 * workspaces under the current one. Team ↔ team is the organization case; personal ↔ team runs
 * only where the deployment still has personal workspaces (D28: shown when the BE returns one).
 */

/** The personal workspace's row: named "Personal" (it has no slug of its own). */
function personalRow(page: Page) {
  return page
    .getByTestId('identity-menu')
    .getByRole('button', { name: /^\S*\s*Personal/ });
}

test.describe('Organization switching (identity menu)', () => {
  test.beforeEach(async () => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (auth.mail_outbox)',
    );
  });

  test('switch workspace moves between two organizations', async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
    const first = await createTeamOrgAndOpenHome(page);
    const second = await createTeamOrgAndOpenHome(page);

    await selectOrganizationInSwitcher(page, first.slug);
    // Landed: Automations of the organization switched to — and the menu is gone.
    await expect(page).toHaveURL(
      (url) => url.href.includes(`/organization/${first.slug}/automations`),
      {
        timeout: 15000,
      },
    );
    await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('identity-menu')).toHaveCount(0);
    await expect(page.getByTestId('identity-button')).toContainText(first.name);

    await selectOrganizationInSwitcher(page, second.slug);
    await expect(page).toHaveURL(
      (url) => url.href.includes(`/organization/${second.slug}/automations`),
      {
        timeout: 15000,
      },
    );
    await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });
  });

  /*
   * magnozy-be keeps one live access token per session, scoped to the organization the session was last
   * switched to. A second tab opening another organization retires the first tab's token; the first
   * tab's refresh then answers with a token for the OTHER organization. Carried, it would read and
   * write that organization's records under this tab's screen — so the tab switches back first.
   */
  test('a tab keeps its own organization when another tab moves the session', async ({
    page,
    context,
  }) => {
    await registerNewUserAndGoToDashboard(page);
    const first = await createTeamOrgAndOpenHome(page);
    const second = await createTeamOrgAndOpenHome(page);
    await selectOrganizationInSwitcher(page, first.slug);
    await expect(page).toHaveURL(
      (url) => url.href.includes(`/organization/${first.slug}/automations`),
      {
        timeout: 15000,
      },
    );
    await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });

    // Tab two opens the second organization: its switch moves the session to it.
    const otherTab = await context.newPage();
    await otherTab.goto(`/organization/${second.slug}/automations`);
    await expect(otherTab.getByTestId('automations-page')).toBeVisible({
      timeout: 20000,
    });

    // Tab one carries on in the first organization. its home sends nothing, so a fresh load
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
    await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 20000 });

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
    await expect(page.getByTestId('settings-section-org-members')).toBeVisible({
      timeout: 15000,
    });
    await expect.poll(() => claims.length, { timeout: 10000 }).toBeGreaterThan(0);
    expect(claims.filter((claim) => claim !== ownOrganization)).toEqual([]);
    await expect(page).toHaveURL((url) =>
      url.href.includes(`/organization/${first.slug}/`),
    );
    await otherTab.close();
  });

  test('switcher moves between the personal workspace and a team', async ({ page }) => {
    await registerNewUserAndGoToDashboard(page);
    const team = await createTeamOrgAndOpenHome(page);

    await openOrganizationSwitcher(page);
    // Both of this member's team workspaces are listed; a personal one only where it exists.
    await expect(page.getByTestId(`identity-workspace-${team.slug}`)).toBeVisible();
    test.skip(
      (await personalRow(page).count()) === 0,
      'personal workspaces are off on this deployment (the identity menu lists none)',
    );
    // A personal workspace has no team pages: it lands on the picker, whose list leads
    // back into one.
    await personalRow(page).click();
    await expect(page).toHaveURL(/\/workspaces(?:[?#]|$)/, { timeout: 15000 });
    await expect(page.getByTestId('organization-page')).toBeVisible({ timeout: 15000 });

    await page.getByTestId(`organization-picker-option-${team.slug}`).click();
    await expect(page).toHaveURL(
      (url) => url.href.includes(`/organization/${team.slug}/automations`),
      {
        timeout: 15000,
      },
    );
    await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });
  });
});
