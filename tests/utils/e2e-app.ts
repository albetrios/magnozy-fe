import { expect, type Locator, type Page, test } from '@playwright/test';

import { establishSessionInPage, navigateInApp } from '@/tests/utils/e2e-auth.ts';
import { probeLiveDeployment } from '@/tests/utils/e2e-deployment-mode.ts';
import { byTestId, expectLoginFormReady, gotoApp } from '@/tests/utils/e2e-hybrid.ts';
import { createSessionViaEmailCode } from '@/tests/utils/e2e-session.ts';
import { createTeamOrganization } from '@/tests/utils/e2e-tenancy.ts';

/** The organization's sections by their nav id, in nav order (`SECTION_VALUES`). */
export const APP_ROOMS = ['automations', 'inbox', 'audience', 'broadcasts'] as const;

/** A section's nav id (`nav-<section>`, `all-sections-<section>`). */
export type AppRoom = (typeof APP_ROOMS)[number];

/** Where a section lands: its path and page root test id. */
export const APP_ROOM_PAGES: Record<AppRoom, { path: string; testId: string }> = {
  automations: { path: 'automations', testId: 'automations-page' },
  inbox: { path: 'inbox', testId: 'inbox-page' },
  audience: { path: 'audience', testId: 'audience-page' },
  broadcasts: { path: 'broadcasts', testId: 'broadcasts-page' },
};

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
 * Automations home (D69).
 *
 * Every request goes through `page.request`, the app's own origin and its `/api` proxy, so the
 * refresh cookie lands in the browser context and a cold `page.goto` (a deep link) restores the
 * session. The page takes the token already scoped to the organization, so the guards meet a
 * provisioned owner. Skips when the live magnozy-be has team organizations turned off — there is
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
    'team organizations are off on this magnozy-be (TEAM_ORGANIZATION_ENABLED=false)',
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
  await expectRoomReady(page, 'automations');
  return { slug, email };
}

/**
 * The room is on screen: its URL, its page root and — the a11y guard — exactly one
 * named `h1` (a room's heading follows its state: the hero, or the empty state's title).
 */
export async function expectRoomReady(page: Page, room: AppRoom): Promise<void> {
  const { path, testId } = APP_ROOM_PAGES[room];
  await expect(page).toHaveURL(new RegExp(`/organization/[^/]+/${path}(?:[?#]|$)`), {
    timeout: 15_000,
  });
  await expect(page.getByTestId(testId)).toBeVisible({ timeout: 15_000 });
  const heading = page.getByRole('heading', { level: 1, name: /\S/ });
  await expect(heading).toHaveCount(1, { timeout: 15_000 });
}

/**
 * The retired Dashboard's name (D69): its URL redirects to Automations, the workspace home.
 * `visual.e2e.test.ts` still names it until its baseline row re-shoots the home.
 */
type RetiredHomeRoom = 'dashboard';

/** The room has loaded its rows: no skeleton left in it. */
export async function expectRoomLoaded(
  page: Page,
  room: AppRoom | RetiredHomeRoom,
): Promise<void> {
  const root = page.getByTestId(
    APP_ROOM_PAGES[room === 'dashboard' ? 'automations' : room].testId,
  );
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
 * Opens a room the way a member does: its tab — the header's top nav from `md`, the
 * dock on a phone (both hold all four sections, `nav-<section>`).
 */
export async function openRoomFromShell(page: Page, room: AppRoom): Promise<void> {
  await byTestId(page, `nav-${room}`).click();
  await expectRoomReady(page, room);
}
