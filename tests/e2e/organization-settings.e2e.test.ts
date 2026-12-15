import { expect, test } from '@playwright/test';

import { AUTH_EMAIL_CODE_SEND_PATH } from '@/tests/utils/auth-api-paths.ts';
import { openNewOrganization } from '@/tests/utils/e2e-app.ts';
import { uniqueE2eEmail } from '@/tests/utils/e2e-faker.ts';
import { byTestId, openSettingsHash } from '@/tests/utils/e2e-hybrid.ts';
import {
  pollVerificationCodeFromMailOutbox,
  verifyDatabaseConnection,
} from '@/tests/utils/e2e-session.ts';
import { echoedVerificationCode } from '@/tests/utils/e2e-verification-code.ts';

/**
 * Workspace settings UI — the team owner's panels in the settings hash modal (D22): General,
 * Members, Roles and API keys. The HTTP contracts live in `tenancy-api.e2e.test.ts`; this
 * drives the panels a team owner actually sees.
 */
test.describe('Workspace settings', () => {
  test.beforeEach(async () => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (mail_outbox)',
    );
  });

  test('General shows the workspace and its name field', async ({ page }) => {
    await openNewOrganization(page);

    await openSettingsHash(page, 'organization', 'general');
    const section = page.getByTestId('settings-section-org-general');
    await expect(section).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(byTestId(page, 'org-name')).not.toHaveValue('');
    // The owner can delete the workspace; that is where its danger zone lives.
    await expect(byTestId(page, 'org-delete-open')).toBeVisible();
  });

  /** Settings › Members lists the creating owner. */
  test('Members lists the creating owner', async ({ page }) => {
    const { email } = await openNewOrganization(page);

    await openSettingsHash(page, 'organization', 'members');
    const section = page.getByTestId('settings-section-org-members');
    await expect(section).toBeVisible({ timeout: 15000 });
    // a11y guard: the section heading is exposed.
    await expect(
      section.getByRole('heading', { name: 'Members', level: 1 }),
    ).toBeVisible();

    const rows = section.getByTestId('members-row');
    await expect(rows).toHaveCount(1, { timeout: 15000 });
    await expect(rows.first()).toContainText(email);
  });

  /**
   * The invite card sends the address a person typed, key by key (not `fill()`, which sets
   * the property in one shot and would hide a per-keystroke reset), with the role picked.
   * Asserting on the REQUEST keeps this about the card: a fresh workspace may sit on a
   * one-seat plan, where magnozy-be answers 409 `seat_limit_reached` — a plan verdict.
   */
  test('the invite card sends the recipient a user typed', async ({ page }) => {
    await openNewOrganization(page);

    await openSettingsHash(page, 'organization', 'members');
    await expect(page.getByTestId('members-invite')).toBeVisible({ timeout: 15000 });

    const recipient = uniqueE2eEmail('invite-retained');
    const emailField = byTestId(page, 'members-invite-emails');
    await emailField.click();
    await page.keyboard.type(recipient, { delay: 20 });
    await expect(emailField).toHaveValue(recipient);
    // a11y guard: a valid address leaves the field un-flagged.
    await expect(emailField).not.toHaveAttribute('aria-invalid', 'true');

    await byTestId(page, 'members-invite-role-viewer').click();

    const invite = page.waitForRequest(
      (request) =>
        request.method() === 'POST' &&
        request.url().includes('/tenancy/organization/memberships'),
      { timeout: 15000 },
    );
    await byTestId(page, 'members-invite-send').click();
    expect((await invite).postDataJSON()).toMatchObject({ emails: [recipient] });
  });

  test('an invalid address is flagged and never sent', async ({ page }) => {
    await openNewOrganization(page);
    await openSettingsHash(page, 'organization', 'members');
    let sent = false;
    page.on('request', (request) => {
      if (
        request.method() === 'POST' &&
        request.url().includes('/tenancy/organization/memberships')
      ) {
        sent = true;
      }
    });

    const emailField = byTestId(page, 'members-invite-emails');
    await emailField.fill('not-an-address');
    await byTestId(page, 'members-invite-send').click();
    await expect(emailField).toHaveAttribute('aria-invalid', 'true');
    expect(sent).toBe(false);
  });

  /**
   * An API key round trip: create, the step-up re-sign-in magnozy-be asks for (a fresh code is
   * emailed to this passwordless owner; magnozy-be echoes it on the send in TEST_MODE, else it
   * is the newest in the outbox), the secret shown once, then the key in the list.
   */
  test('an API key can be created, revealed once, and then listed', async ({ page }) => {
    test.slow();
    const { email } = await openNewOrganization(page);

    await openSettingsHash(page, 'organization', 'api-keys');
    await expect(page.getByTestId('settings-organization-integrations')).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByTestId('apikeys-empty')).toBeVisible({ timeout: 15000 });

    await byTestId(page, 'apikey-name').fill('Production server');
    const stepUpCodeSent = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        response.url().includes(AUTH_EMAIL_CODE_SEND_PATH),
      { timeout: 15000 },
    );
    await byTestId(page, 'apikey-create').click();
    await expect(page.getByTestId('step-up-dialog')).toBeVisible({ timeout: 15000 });
    let sent = await stepUpCodeSent;
    if (sent.status() === 429) {
      // The sign-in code went to this address moments ago, and magnozy-be sends one code a
      // minute per address. The step-up card sends again by itself when the wait ends
      // (StepUpDialog's automatic re-send), so wait for that send's 200 — pressing Resend as
      // well would ask too soon and be refused. Resend is pressed only if no send arrives.
      const body = (await sent.json()) as { error?: { retry_after_seconds?: number } };
      const waitSeconds = body.error?.retry_after_seconds ?? 60;
      const codeSent = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes(AUTH_EMAIL_CODE_SEND_PATH) &&
          response.status() === 200,
        { timeout: (waitSeconds + 30) * 1000 },
      );
      const sentByItself = await Promise.race([
        codeSent.then(() => true),
        page.waitForTimeout((waitSeconds + 10) * 1000).then(() => false),
      ]);
      if (!sentByItself) await byTestId(page, 'step-up-resend').click();
      sent = await codeSent;
    }
    expect(sent.status(), 'the step-up code was sent').toBe(200);
    const stepUpCode =
      (await echoedVerificationCode(sent)) ??
      (await pollVerificationCodeFromMailOutbox(email));
    await byTestId(page, 'step-up-code').fill(stepUpCode);
    await byTestId(page, 'step-up-submit').click();

    // The secret is shown exactly once, in a dialog that only its own button closes.
    const secret = page.getByTestId('apikey-secret');
    await expect(secret).toBeVisible({ timeout: 15000 });
    await expect(secret).toHaveRole('alertdialog');
    await expect(page.getByTestId('apikey-secret-value')).toHaveText(/^ak_\w+/);
    await page.keyboard.press('Escape');
    await expect(secret).toBeVisible();
    await byTestId(page, 'apikey-secret-confirm').click();
    await expect(secret).toBeHidden();

    const list = page.getByTestId('apikeys-list');
    await expect(list.getByTestId('apikey-row')).toHaveCount(1, { timeout: 15000 });
    await expect(list).toContainText('Production server');
  });

  test('Roles shows the four built-in roles', async ({ page }) => {
    await openNewOrganization(page);

    await openSettingsHash(page, 'organization', 'roles');
    await expect(page.getByTestId('settings-section-org-roles')).toBeVisible({
      timeout: 15000,
    });
    for (const role of ['owner', 'admin', 'editor', 'viewer']) {
      await expect(byTestId(page, `roles-card-${role}`)).toBeVisible({ timeout: 15000 });
    }
    await expect(byTestId(page, 'roles-matrix')).toBeVisible();
  });
});
