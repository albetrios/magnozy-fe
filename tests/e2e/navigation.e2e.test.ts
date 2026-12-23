import { expect, test } from '@playwright/test';

import { expectLoginFormReady } from '@/tests/utils/e2e-hybrid.ts';

test.describe('Navigation', () => {
  test('unknown routes show 404 page', async ({ page }) => {
    await page.goto('/some-nonexistent-page');
    await expect(page.getByTestId('not-found-page')).toBeVisible({ timeout: 5000 });
  });

  test('protected routes redirect to login when unauthenticated', async ({ page }) => {
    for (const path of [
      '/',
      '/onboarding',
      '/workspaces',
      '/organization',
      '/organization/acme/automations',
    ] as const) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
      await expectLoginFormReady(page);
    }
  });

  test('login page is accessible without auth', async ({ page }) => {
    await page.goto('/login');
    await expectLoginFormReady(page);
  });

  test('two-factor page is accessible without auth (and the old /mfa URL leads there)', async ({
    page,
  }) => {
    await page.goto('/login/two-factor');
    await expect(page.getByTestId('mfa-page')).toBeVisible();
    await page.goto('/mfa');
    await expect(page).toHaveURL(/\/login\/two-factor/);
    await expect(page.getByTestId('mfa-page')).toBeVisible();
  });

  test('the old /unauthorized URL resolves through the guards to sign-in for a guest', async ({
    page,
  }) => {
    // `/unauthorized` now redirects to the active workspace's forbidden page, or to `/`
    // with none (D10) — and `/` sends a guest to sign in.
    await page.goto('/unauthorized');
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    await expectLoginFormReady(page);
  });

  test('the invitation page is public — a guest sees the card, not a bounce', async ({
    page,
  }) => {
    // Public since the launch (workspace-invitation.md): the old URL redirects with its
    // token, the page scrubs the token from the address bar.
    await page.goto('/accept-invite/inv_expired?token=tok_e2e_guest');
    await expect(page).toHaveURL(/\/invite\/inv_expired/, { timeout: 10000 });
    await expect(page.getByTestId('accept-invite-card')).toBeVisible({ timeout: 15000 });
    await expect.poll(() => page.url()).not.toContain('tok_e2e_guest');
  });

  test('protected route preserves the intended destination in the redirect param', async ({
    page,
  }) => {
    await page.goto('/onboarding');
    await expect(page).toHaveURL(/\/login\?redirect=/, { timeout: 5000 });
    // requireAuth(location.href) carries the original path so login can return there.
    expect(decodeURIComponent(new URL(page.url()).search)).toContain('onboarding');
    await expectLoginFormReady(page);
  });

  test('a short link of an older email asks a guest to sign in, keeping its id', async ({
    page,
  }) => {
    const link = '/inbox/igcv_a1b2c3d4e5f6g7h8i9j0k';
    await page.goto(link);
    await expect(page).toHaveURL(/\/login\?redirect=/, { timeout: 10000 });
    expect(new URL(page.url()).searchParams.get('redirect')).toBe(link);
    await page.goto('/health/anything');
    await expect(page.getByTestId('not-found-page')).toBeVisible({ timeout: 5000 });
  });

  test('deeply nested unknown routes fall through to the 404 page', async ({ page }) => {
    await page.goto('/some/deeply/nested/unknown/route');
    await expect(page.getByTestId('not-found-page')).toBeVisible({ timeout: 5000 });
    await expect(
      page.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeVisible();
  });

  test('an unknown path inside an organization asks a guest to sign in, keeping the path', async ({
    page,
  }) => {
    // Inside an organization the shell's guard runs first, so a guest never reaches the
    // 404 — and a member never does either: an unknown in-org path goes to their role
    // home with "Page not found" (S:115, `app-dialog-routes.e2e.test.ts`).
    await page.goto('/organization/acme/does/not/exist');
    await expect(page).toHaveURL(/\/login\?redirect=/, { timeout: 10000 });
    const redirect = new URL(page.url()).searchParams.get('redirect') ?? '';
    expect(redirect).toContain('/organization/acme/does/not/exist');
    await expectLoginFormReady(page);
  });

  test('404 page offers a labelled way back that lands on login when unauthenticated', async ({
    page,
  }) => {
    await page.goto('/some-nonexistent-page');
    // Signed out, the 404's one action is "Back to sign in".
    const back = page.getByRole('link', { name: 'Back to sign in' });
    await expect(back).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('status-primary')).toHaveAttribute('href', '/login');
    await expect(page).toHaveTitle(/Page not found/);
    await back.click();
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
    await expectLoginFormReady(page);
  });
});
