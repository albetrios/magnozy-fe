import { expect, type Page } from '@playwright/test';

import { PRODUCT_NAMESPACE } from '@/lib/product-identity.ts';
import { installE2eCaptchaHeadersOnAuthApi } from '@/tests/utils/e2e-captcha.ts';

/**
 * Stable English accessible names from `src/locales/en/*.json` for hybrid E2E
 * assertions. Actions still use `data-testid`; roles/labels guard a11y + i18n wiring.
 */
export const AUTH_LABELS = {
  email: /^email address$/i,
  continue: /^continue$/i,
  verifyAndContinue: /verify & continue/i,
  enterVerificationCode: /^6-digit code$/i,
} as const;

/**
 * The organization shell's header (the section bar — the default shell for a team
 * deployment): search is named by the words it shows, "Search or jump to" (WCAG 2.5.3 Label in
 * Name); the avatar names the member and opens the Account menu, which holds the platform rows.
 */
export const LAYOUT_LABELS = {
  search: /^search or jump to/i,
  // The member's name, then what else the avatar carries: pending invitations.
  userMenu: /\S/,
  accountMenu: /^you$/i,
  notifications: /notification/i,
  appearanceRow: /^appearance & language$/i,
} as const;

/**
 * Primary locator for E2E actions — stable across design changes.
 *
 * Filtered to visible elements: shell testids (org switcher, user menu) exist
 * twice at desktop width — the desktop instance plus a hidden mobile-shell
 * twin — which breaks strict mode and can hand `.first()` the invisible one.
 */
export function byTestId(page: Page, testId: string) {
  return page.getByTestId(testId).locator('visible=true').first();
}

/** Fill/click via test id (preferred for interactions). */
export async function fillTestId(
  page: Page,
  testId: string,
  value: string,
): Promise<void> {
  await byTestId(page, testId).fill(value);
}

export async function clickTestId(page: Page, testId: string): Promise<void> {
  await byTestId(page, testId).click();
}

/**
 * Types a 6-character email sign-in code into TotpCodeInput (alphanumeric); the sixth
 * character submits. Uses the hidden `input-otp` input — `keyboard.type` on the
 * container is flaky in WebKit/Firefox. magnozy-be's local echo prefills the field
 * (`debug_verification_code`), and a full field takes no more keys, so it is cleared
 * first and gets the code this caller holds.
 */
export async function typeEmailVerificationCode(
  page: Page,
  verificationCode: string,
): Promise<void> {
  const input = page.getByTestId('auth-email-code');
  // eslint-disable-next-line sonarjs/no-forced-browser-interaction -- the OTP field renders slot overlays above the real input; a plain click targets the overlay and never focuses it
  await input.click({ force: true });
  await input.fill('');
  await input.pressSequentially(verificationCode, { delay: 20 });
}

/**
 * {@link typeEmailVerificationCode}, then presses Verify when the sign-in screen is
 * still up a beat later (the auto-submit did not fire).
 */
export async function fillEmailVerificationCode(
  page: Page,
  verificationCode: string,
): Promise<void> {
  await typeEmailVerificationCode(page, verificationCode);

  const verifyButton = page.getByTestId('auth-email-verify');
  await expect(verifyButton)
    .toBeEnabled({ timeout: 5000 })
    .catch(() => undefined);

  const leftLogin = page.waitForURL(/\/(onboarding|organization(?:[/?#]|$))/, {
    timeout: 15000,
  });

  await Promise.race([leftLogin, page.waitForTimeout(800)]).catch(() => undefined);

  if (page.url().includes('/login') && (await verifyButton.isEnabled())) {
    await verifyButton.click();
    await leftLogin.catch(() => undefined);
  }
}

/**
 * Hybrid assertion: element is visible by test id AND exposed with the expected
 * accessible role/name (catches missing labels without brittle copy-only tests).
 */
export async function expectHybridVisible(
  page: Page,
  testId: string,
  accessible: { role: Parameters<Page['getByRole']>[0]; name: string | RegExp },
): Promise<void> {
  await expect(page.getByTestId(testId)).toBeVisible();
  await expect(page.getByRole(accessible.role, { name: accessible.name })).toBeVisible();
}

/** Navigate and wait for bootstrap/lazy-route spinners to clear. */
export async function gotoApp(
  page: Page,
  path: string,
  opts?: { timeout?: number },
): Promise<void> {
  // Passed as an arg: addInitScript serialises the callback into the browser, so
  // it cannot close over a Node-side import.
  await page.addInitScript((key: string) => {
    sessionStorage.setItem(key, '1');
  }, `${PRODUCT_NAMESPACE}-auth-skip-auto-google`);
  if (path === '/login' || path.startsWith('/login?')) {
    await installE2eCaptchaHeadersOnAuthApi(page);
  }
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  const timeout = opts?.timeout ?? 15000;
  const spinner = page.getByTestId('full-page-spinner');
  await spinner.waitFor({ state: 'hidden', timeout }).catch(() => undefined);
}

/**
 * Client-side navigation without reload — keeps in-memory access token after API login.
 * Requires dev hook `__magnozyFeRouter` from `main.tsx`.
 */
export async function navigateAuthenticated(
  page: Page,
  path: string,
  opts?: { timeout?: number },
): Promise<void> {
  await page.evaluate(async (to) => {
    const router = (
      globalThis as typeof globalThis & {
        __magnozyFeRouter?: { navigate: (opts: { to: string }) => Promise<void> | void };
      }
    ).__magnozyFeRouter;
    if (!router) throw new Error('__magnozyFeRouter is not exposed (dev-only)');
    await router.navigate({ to });
  }, path);
  const timeout = opts?.timeout ?? 15000;
  await page
    .getByTestId('full-page-spinner')
    .waitFor({ state: 'hidden', timeout })
    .catch(() => undefined);
}

/** Opens the hash-driven settings modal at `#settings/<scope>/<section>` without reloading. */
export async function openSettingsHash(
  page: Page,
  scope: 'account' | 'organization',
  section: string,
): Promise<void> {
  await page.evaluate(
    ({ scope: s, section: sec }) => {
      window.location.hash = `#settings/${s}/${sec}`;
    },
    { scope, section },
  );
  await expect(page.getByTestId('settings-modal')).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('dialog')).toBeVisible();
}

/** Unified auth screen — email panel open by default on `/login`. */
export async function expectAuthScreenReady(page: Page): Promise<void> {
  // 15s across the board: after a logout hard-navigation the login island is a
  // cold lazy chunk, and the 5s default flaked under full-suite load.
  await expect(page.getByTestId('login-page')).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId('auth-form')).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId('auth-email-panel')).toBeVisible({ timeout: 15000 });
  await expect(page.getByLabel(AUTH_LABELS.email)).toBeVisible();
}

/** Sends email verification code and opens the verification step. */
export async function submitAuthEmailForCode(page: Page, email: string): Promise<void> {
  await installE2eCaptchaHeadersOnAuthApi(page);
  await fillTestId(page, 'auth-email', email);
  await clickTestId(page, 'auth-email-submit');
  await expect(page.getByTestId('auth-email-verify-panel')).toBeVisible({
    timeout: 10000,
  });
}

/**
 * Waits until Turnstile has minted a token (or captcha is off) before auth form submit.
 * Prefer {@link installE2eCaptchaHeadersOnAuthApi} for E2E — this remains for Turnstile UI checks.
 */
export async function waitForAuthCaptchaReady(page: Page): Promise<void> {
  await page
    .waitForFunction(
      () => {
        const widget = document.querySelector('[data-testid="auth-captcha-widget"]');
        if (!widget) return true;
        const peek = (
          globalThis as typeof globalThis & {
            __magnozyFePeekTurnstileToken?: () => string | undefined;
          }
        ).__magnozyFePeekTurnstileToken;
        return typeof peek === 'function' && Boolean(peek());
      },
      { timeout: 15_000 },
    )
    .catch(() => undefined);
}

/** Completes email verification — waits for post-auth navigation. */
export async function verifyAuthEmailCode(
  page: Page,
  verificationCode: string,
): Promise<void> {
  await fillEmailVerificationCode(page, verificationCode);
  await expect(page).not.toHaveURL(/\/login$/, { timeout: 15_000 });
}

/** Login page contract: default email OTP entry (hybrid). */
export async function expectLoginFormReady(page: Page): Promise<void> {
  await expectAuthScreenReady(page);
  await expectHybridVisible(page, 'auth-email-submit', {
    role: 'button',
    name: AUTH_LABELS.continue,
  });
}

/** App shell header controls — testid for click, role for a11y guard. */
export async function expectAppHeaderReady(page: Page): Promise<void> {
  await expect(page.getByTestId('header')).toBeVisible();
  await expectHybridVisible(page, 'search-trigger', {
    role: 'button',
    name: LAYOUT_LABELS.search,
  });
  // The avatar is named by the member (their name, then any pending invitations).
  const userMenu = byTestId(page, 'user-menu-trigger');
  await expect(userMenu).toHaveRole('button');
  await expect(userMenu).toHaveAccessibleName(LAYOUT_LABELS.userMenu);
}

/**
 * Opens the You menu from the avatar (launch shell, D3): Profile, Security,
 * Email notifications, Theme, Appearance & language, Help and shortcuts,
 * Report a bug and Sign out. A `role="menu"` popover from `md` (D78), a bottom
 * sheet on a phone — both named "You".
 */
export async function openAccountMenu(page: Page): Promise<void> {
  await clickTestId(page, 'user-menu-trigger');
  await expect(page.getByTestId('account-menu')).toBeVisible();
  // a11y guard: the panel is exposed as "You" — a menu from `md`, a sheet dialog on a phone.
  await expect(
    page
      .getByRole('menu', { name: LAYOUT_LABELS.accountMenu })
      .or(page.getByRole('dialog', { name: LAYOUT_LABELS.accountMenu })),
  ).toBeVisible();
}

/**
 * Opens Settings → Appearance from the You menu's "Appearance & language" row (D18, D51):
 * the theme, reduce motion, then the locale cards (direction, language, dates, money).
 */
export async function openAppearanceDrawer(page: Page): Promise<void> {
  await openAccountMenu(page);
  // a11y guard: the row is a labelled menu item (D78).
  await expect(
    page.getByRole('menuitem', { name: LAYOUT_LABELS.appearanceRow }),
  ).toBeVisible();
  await clickTestId(page, 'account-menu-appearance');
  await expect(page).toHaveURL(/#settings\/account\/appearance$/);
  await expect(page.getByTestId('settings-section-appearance')).toBeVisible({
    timeout: 10_000,
  });
}

/** Opens the notification center from the bell before You (D2). */
export async function openNotificationCenter(page: Page): Promise<void> {
  await clickTestId(page, 'notification-bell');
  await expect(page.getByTestId('notification-popover')).toBeVisible();
}

/** `<html>`'s class in dark mode — assert it before a dark shot or scan. */
export const DARK_HTML_CLASS = /(?:^|\s)dark(?:\s|$)/;

/**
 * Dark mode the way a member has it: the saved preference (`useThemeStore`'s
 * `theme-preference`), seeded before the app boots, so `theme-init.js` paints
 * dark from the first frame and the store rehydrates to dark. Adding `.dark`
 * after the load raced that rehydrate, which put the saved mode — light, the
 * default — back: the "dark" 404 was shot light whenever it lost (flaky).
 */
export async function seedDarkMode(page: Page): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem(
      'theme-preference',
      JSON.stringify({ state: { theme: 'dark' }, version: 8 }),
    );
  });
}

/**
 * Picks Light or Dark from the You menu's Theme row (System lives in Settings →
 * Appearance, D24), then closes the menu (the row keeps it open) and waits for
 * it to be gone.
 */
export async function chooseThemeMode(page: Page, mode: 'light' | 'dark'): Promise<void> {
  await openAccountMenu(page);
  await clickTestId(page, `account-menu-theme-${mode}`);
  await expect(page.getByTestId(`account-menu-theme-${mode}`)).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('account-menu')).toHaveCount(0);
}
