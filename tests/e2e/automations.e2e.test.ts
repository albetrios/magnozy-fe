import { expect, type Page, test } from '@playwright/test';
import pg from 'pg';

import { expectRoomReady, openNewOrganization } from '@/tests/utils/e2e-app.ts';
import { seedInstagramAccount } from '@/tests/utils/e2e-channel-account.ts';
import { byTestId, clickTestId, gotoApp } from '@/tests/utils/e2e-hybrid.ts';
import { requireDatabaseUrl } from '@/tests/utils/e2e-session.ts';

/**
 * Automations (L24–L26): the list is the workspace home; New automation opens the start picker
 * sheet, a pick opens the builder, and Go live — after its confirm (D6) — puts the automation
 * live on magnozy-be. The workspace's Instagram account is seeded in magnozy-be's Postgres
 * (`seedInstagramAccount`): connecting for real needs Meta's login.
 */

/** The automation's status as magnozy-be stores it. */
async function storedStatus(name: string, accountId: string): Promise<string | null> {
  const client = new pg.Client({ connectionString: requireDatabaseUrl() });
  await client.connect();
  try {
    const result = await client.query<{ status: string }>(
      `SELECT a.status FROM app.automations a
         JOIN app.channel_accounts c ON c.id = a.channel_account_id
        WHERE a.name = $1 AND c.public_id = $2 AND a.deleted_at IS NULL`,
      [name, accountId],
    );
    return result.rows[0]?.status ?? null;
  } finally {
    await client.end().catch(() => undefined);
  }
}

/** Stops an automation as magnozy-be does after five texts Instagram refused in a row. */
async function stopForRefusedText(name: string): Promise<void> {
  const client = new pg.Client({ connectionString: requireDatabaseUrl() });
  await client.connect();
  try {
    await client.query(
      `UPDATE app.automations SET stopped_reason = 'bad_text', stopped_at = now()
        WHERE name = $1 AND deleted_at IS NULL`,
      [name],
    );
  } finally {
    await client.end().catch(() => undefined);
  }
}

/** A new owner's workspace with a connected Instagram account, standing on its Automations. */
async function openWorkspaceWithAccount(page: Page) {
  const { slug } = await openNewOrganization(page);
  const account = await seedInstagramAccount(slug);
  // A cold load restores the session from the refresh cookie and reads the new account.
  await gotoApp(page, `/organization/${slug}/automations`);
  await expectRoomReady(page, 'automations');
  await expect(byTestId(page, 'identity-button')).toContainText(account.handle);
  return { slug, account };
}

/** Go live first asks for the starter message's link and opens its box: add one. */
async function addStarterLink(page: Page) {
  await expect(page.getByTestId('builder-hint')).toContainText(
    'Add your link to message 1',
  );
  await clickTestId(page, 'builder-golive');
  await page.getByTestId('builder-link-title').fill('Get the link');
  await page.getByTestId('builder-link-url').fill('https://example.com/guide');
  await clickTestId(page, 'builder-link-save');
  await expect(page.getByTestId('builder-link-title')).toBeHidden();
}

test.describe('Automations', () => {
  test('without an account the home asks to connect Instagram', async ({ page }) => {
    await openNewOrganization(page);
    await expect(page.getByTestId('automations-connect')).toBeVisible({ timeout: 15000 });
    await expect(
      page.getByRole('heading', { level: 2, name: 'Nothing is answering yet' }),
    ).toBeVisible();
  });

  test('list → New automation → builder → Go live', async ({ page }) => {
    const { slug, account } = await openWorkspaceWithAccount(page);

    // The fresh list: nothing answering yet, and a way to start.
    await expect(page.getByTestId('automations-empty')).toBeVisible();
    await clickTestId(page, 'automations-new');

    // The start picker: a bottom sheet over the list, on screen (not below the fold).
    await expect(page).toHaveURL((url) =>
      url.href.includes(`/organization/${slug}/automations/create`),
    );
    const picker = page.getByTestId('new-automation-sheet');
    await expect(picker).toBeVisible();
    await expect(picker).toBeInViewport();
    await expect(picker).toHaveRole('dialog');
    await expect(page.getByTestId('new-automation-search')).toBeFocused();
    await clickTestId(page, 'new-automation-row-comment');

    // The builder: nothing saved yet; a name is the first thing it asks for.
    await expect(page).toHaveURL(/\/automations\/new\/edit\?start=comment/);
    const builder = page.getByTestId('builder-sheet');
    await expect(builder).toBeVisible({ timeout: 15000 });
    await expect(builder).toBeInViewport();
    await expect(page.getByTestId('builder-hint')).toContainText(/name your automation/i);

    const name = `E2E price reply ${Date.now().toString(36)}`;
    await page.getByTestId('builder-name').fill(name);
    const keywords = page.getByTestId('builder-keywords');
    await keywords.fill('price');
    await keywords.press('Enter');
    await expect(builder.getByRole('button', { name: /remove.*price/i })).toBeVisible();

    await addStarterLink(page);

    // Go live asks first (D6); Not yet keeps the draft open.
    await clickTestId(page, 'builder-golive');
    const confirm = page.getByRole('alertdialog', { name: `Go live with “${name}”?` });
    await expect(confirm).toBeVisible();
    await clickTestId(page, 'builder-golive-cancel');
    await expect(confirm).toBeHidden();
    await expect(builder).toBeVisible();

    await clickTestId(page, 'builder-golive');
    await expect(confirm).toBeVisible();
    await clickTestId(page, 'builder-golive-confirm');

    // Back on the list: the automation is live, there and on magnozy-be.
    await expect(page).toHaveURL(
      (url) => url.pathname === `/organization/${slug}/automations`,
      {
        timeout: 15000,
      },
    );
    const list = page.getByTestId('automations-list');
    await expect(
      list.getByRole('button', { name: `Edit automation: ${name}` }),
    ).toBeVisible({
      timeout: 15000,
    });
    await expect(list.getByText('Live', { exact: true })).toBeVisible();
    await expect.poll(() => storedStatus(name, account.id)).toBe('live');
  });

  test('a live automation opens back into the builder from its row', async ({ page }) => {
    const { account } = await openWorkspaceWithAccount(page);
    await clickTestId(page, 'automations-new');
    await clickTestId(page, 'new-automation-row-comment');
    const name = `E2E reopen ${Date.now().toString(36)}`;
    await page.getByTestId('builder-name').fill(name);
    await page.getByTestId('builder-keywords').fill('link');
    await page.getByTestId('builder-keywords').press('Enter');
    await addStarterLink(page);
    await clickTestId(page, 'builder-golive');
    await clickTestId(page, 'builder-golive-confirm');
    await expect.poll(() => storedStatus(name, account.id)).toBe('live');

    const list = page.getByTestId('automations-list');
    await list.getByRole('button', { name: `Edit automation: ${name}` }).click();
    await expect(page).toHaveURL(/\/automations\/[^/]+\/edit/);
    await expect(page.getByTestId('builder-sheet')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('builder-name')).toHaveValue(name);
    // A live automation offers Pause, not Go live.
    await expect(byTestId(page, 'builder-pause')).toBeVisible();
  });

  test('a stopped automation says so and why, and the search keeps its spaces', async ({
    page,
  }) => {
    const { slug, account } = await openWorkspaceWithAccount(page);
    await clickTestId(page, 'automations-new');
    await clickTestId(page, 'new-automation-row-comment');
    const name = `E2E board numbers ${Date.now().toString(36)}`;
    await page.getByTestId('builder-name').fill(name);
    await page.getByTestId('builder-keywords').fill('numbers');
    await page.getByTestId('builder-keywords').press('Enter');
    await addStarterLink(page);
    await clickTestId(page, 'builder-golive');
    await clickTestId(page, 'builder-golive-confirm');
    await expect.poll(() => storedStatus(name, account.id)).toBe('live');
    await stopForRefusedText(name);
    await gotoApp(page, `/organization/${slug}/automations`);

    // Stopped everywhere: the row, the top line, the problems strip (#25, #32).
    const list = page.getByTestId('automations-list');
    await expect(list.getByText('Stopped', { exact: true })).toBeVisible({
      timeout: 15000,
    });
    await expect(list).toContainText('Instagram refused its text');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('1 is stopped.');
    await expect(page.getByRole('button', { name: 'Retry failed' })).toHaveCount(0);

    // Typed key by key, a two-word name keeps its space and is found (#26).
    const search = page.getByTestId('automations-search');
    await search.pressSequentially('board numbers');
    await expect(search).toHaveValue('board numbers');
    await expect(
      list.getByRole('button', { name: `Edit automation: ${name}` }),
    ).toBeVisible();

    // "Edit message" opens the builder, which says the same.
    await page
      .getByTestId('automations-banner-problems')
      .getByRole('button', { name: 'Edit message' })
      .click();
    await expect(page.getByTestId('builder-problems')).toContainText(
      'Instagram refused its text',
      { timeout: 15000 },
    );
  });
});
