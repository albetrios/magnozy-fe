import { expect, type Locator, type Page, test } from '@playwright/test';

import { establishSessionInPage, navigateInApp } from '@/tests/utils/e2e-auth.ts';
import { probeLiveDeployment } from '@/tests/utils/e2e-deployment-mode.ts';
import { byTestId, expectLoginFormReady, gotoApp } from '@/tests/utils/e2e-hybrid.ts';
import { createSessionViaEmailCode } from '@/tests/utils/e2e-session.ts';
import { createTeamOrganization } from '@/tests/utils/e2e-tenancy.ts';

/** The organization's sections by their nav id, in nav order. */
export const APP_ROOMS = ['dashboard'] as const;

/** A section's nav id (`nav-<section>`, `all-sections-<section>`). */
export type AppRoom = (typeof APP_ROOMS)[number];

/** Where a section lands and how it names itself: its path, page root test id and one `h1`. */
export const APP_ROOM_PAGES: Record<
  AppRoom,
  { path: string; testId: string; heading: RegExp }
> = {
  dashboard: { path: 'dashboard', testId: 'dashboard-page', heading: /^Dashboard$/ },
};

/** The sections a new member has pinned: the header's tabs from `md`, the phone's tab bar. */
const PINNED_BY_DEFAULT: readonly AppRoom[] = ['dashboard'];

/** How many pins the phone's tab bar holds (`AppLayout.shared.tsx`, D30). */
const PHONE_TAB_BAR_PINS = 4;

/** The two viewports the smoke runs at: desktop and phone. */
export const APP_VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  phone: { width: 375, height: 812 },
} as const;

/** A viewport the smoke runs at. */
export type AppTier = keyof typeof APP_VIEWPORTS;

/**
 * Hides the React Query devtools (`VITE_DEVTOOLS`, on in local development):
 * on a phone their floating toggle sits over the tab bar's "More" and takes its
 * clicks. They are dev tooling, not the product, so they go before the app boots.
 */
export async function hideDevtools(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // Init scripts run before the parser has built <head>, so wait for it.
    const hide = () => {
      const style = document.createElement('style');
      style.textContent = '.tsqd-parent-container { display: none !important; }';
      document.head.append(style);
    };
    if (document.head) hide();
    else document.addEventListener('DOMContentLoaded', hide, { once: true });
  });
}

/**
 * A brand-new user who owns a brand-new team organization, signed in and standing in it on its
 * Dashboard.
 *
 * Every request goes through `page.request`, the app's own origin and its `/api` proxy, so the
 * refresh cookie lands in the browser context and a cold `page.goto` (a deep link) restores the
 * session. The page takes the token already scoped to the organization, so the guards meet a
 * provisioned owner. Skips when the live meepzo-be has team organizations turned off — there is
 * no organization to open then. `email` signs in a given address instead of a fresh one —
 * someone a spec has already invited elsewhere, say. `name` names the organization (a random
 * one otherwise) — a screenshot needs the same name every run.
 */
export async function openNewOrganization(
  page: Page,
  options: { email?: string; name?: string } = {},
): Promise<{ slug: string; email: string }> {
  await hideDevtools(page);
  await gotoApp(page, '/login');
  await expectLoginFormReady(page);

  const { accessToken, email } = await createSessionViaEmailCode(
    page.request,
    options.email,
  );
  const { flags } = await probeLiveDeployment(page.request, accessToken);
  test.skip(
    !flags.teamOrganizations,
    'team organizations are off on this meepzo-be (TEAM_ORGANIZATION_ENABLED=false)',
  );
  const { createStatus, org, teamToken } = await createTeamOrganization(
    page.request,
    accessToken,
    { name: options.name },
  );
  const slug = org?.slug ?? '';
  expect(slug, `the organization was not created (${createStatus})`).not.toBe('');

  await establishSessionInPage(page, teamToken);

  await navigateInApp(page, `/organization/${slug}`);
  await expectRoomReady(page, 'dashboard');
  return { slug, email };
}

/**
 * The room is on screen: its URL, its page root and — the a11y guard — its
 * name as the page's one `h1`.
 */
export async function expectRoomReady(page: Page, room: AppRoom): Promise<void> {
  const { path, testId, heading } = APP_ROOM_PAGES[room];
  await expect(page).toHaveURL(new RegExp(`/organization/[^/]+/${path}(?:[?#]|$)`), {
    timeout: 15_000,
  });
  await expect(page.getByTestId(testId)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
}

/** The room has loaded its rows: no skeleton left in it. */
export async function expectRoomLoaded(page: Page, room: AppRoom): Promise<void> {
  const root = page.getByTestId(APP_ROOM_PAGES[room].testId);
  await expect(root.locator('[data-slot="skeleton"]')).toHaveCount(0, {
    timeout: 15_000,
  });
}

/** A record drawer is open and exposed as a dialog (the a11y guard). */
export async function expectDrawer(page: Page, testId: string): Promise<void> {
  const drawer = byTestId(page, testId);
  await expect(drawer).toBeVisible({ timeout: 15_000 });
  await expect(drawer).toHaveAttribute('role', 'dialog');
}

/**
 * Opens the first body row of a room's list with Enter — the row's keyboard
 * path, which no control inside the row's cells can take for itself.
 */
export async function openFirstRow(rows: Locator): Promise<void> {
  await expect(rows.first()).toBeVisible({ timeout: 15_000 });
  await rows.first().press('Enter');
}

/**
 * Opens a room the way a member does: a pinned room from its tab (the header
 * from `md`, the tab bar on a phone), any other from All sections (the popover
 * from `md`, the sheet behind the tab bar's "More" on a phone).
 */
export async function openRoomFromShell(
  page: Page,
  room: AppRoom,
  tier: AppTier,
): Promise<void> {
  const tabs =
    tier === 'phone' ? PINNED_BY_DEFAULT.slice(0, PHONE_TAB_BAR_PINS) : PINNED_BY_DEFAULT;
  if (tabs.includes(room)) {
    await byTestId(page, `nav-${room}`).click();
  } else {
    const phone = tier === 'phone';
    await byTestId(page, phone ? 'nav-more-sections' : 'all-sections-trigger').click();
    const sections = page.getByTestId(phone ? 'all-sections-sheet' : 'all-sections');
    await expect(sections).toBeVisible();
    await sections.getByTestId(`all-sections-${room}`).click();
    await expect(sections).toBeHidden();
  }
  await expectRoomReady(page, room);
}
