import { expect, type Page, test } from '@playwright/test';

import { gotoApp } from '@/tests/utils/e2e-hybrid.ts';

/**
 * OAuth callback landing (`/callback/$provider`) — the error paths. A real
 * provider round-trip needs live OAuth credentials, but every rejection path
 * is provider-independent: a visit with nothing to exchange falls back to /login,
 * and a provider error or a refused exchange lands on the sign-in error page
 * (`/auth/callback-error`, KICKOFF §4.1) — never a dead spinner — whose one action
 * leads back to sign in.
 */

/** The sign-in error page for `reason`, with its way back to /login. */
async function expectSignInErrorPage(page: Page, reason: string): Promise<void> {
  await expect(page).toHaveURL(
    (url) => url.href.includes(`/auth/callback-error?reason=${reason}`),
    {
      timeout: 20_000,
    },
  );
  await expect(page.getByTestId('callback-error-page')).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 1, name: "Couldn't complete sign-in" }),
  ).toBeVisible();
  await expect(page.getByTestId('callback-error-back')).toHaveAttribute('href', '/login');
}
test.describe('OAuth callback error handling', () => {
  test('a direct visit with no code/state falls back and lands on /login', async ({
    page,
  }) => {
    await gotoApp(page, '/callback/google');
    await expect(page).toHaveURL(/\/login/, { timeout: 15_000 });
  });

  test('a provider denial (error param, no code) lands on the sign-in error page', async ({
    page,
  }) => {
    await gotoApp(page, '/callback/google?error=access_denied');
    await expectSignInErrorPage(page, 'access_denied');
    await page.getByTestId('callback-error-back').click();
    await expect(page).toHaveURL(/\/login/, { timeout: 15_000 });
  });

  test('well-formed but forged code+state is refused by the exchange → sign-in error page', async ({
    page,
  }) => {
    const forgedState = 'a'.repeat(64); // matches the 64-hex shape, minted by no one
    await gotoApp(page, `/callback/google?code=forged-code-123&state=${forgedState}`);
    // magnozy-be refuses a state it never minted as invalid_state.
    await expectSignInErrorPage(page, 'invalid_state');
  });

  test('an unknown provider slug fails closed with no uncaught page error', async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (error) => pageErrors.push(error));

    await gotoApp(page, `/callback/not-a-provider?code=x&state=${'b'.repeat(64)}`);
    await expectSignInErrorPage(page, 'server_error');
    expect(
      pageErrors,
      `uncaught page errors: ${pageErrors.map((e) => e.message).join(', ')}`,
    ).toHaveLength(0);
  });
});
