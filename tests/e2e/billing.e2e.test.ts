import { expect, type Page, type PlaywrightWorkerArgs, test } from '@playwright/test';

import { readAppStripeEnabled } from '@/tests/utils/e2e-app-config.ts';
import { establishSessionInPage, navigateInApp } from '@/tests/utils/e2e-auth.ts';
import { gotoApp, openSettingsHash } from '@/tests/utils/e2e-hybrid.ts';
import {
  createSessionViaEmailCode,
  verifyDatabaseConnection,
} from '@/tests/utils/e2e-session.ts';
import { bearerHeaders, createTeamOrganization } from '@/tests/utils/e2e-tenancy.ts';

/**
 * Billing & subscription UI flow (`#settings/organization/billing`).
 *
 * The HTTP contract is covered by `billing-api.e2e.test.ts`; this spec drives the
 * actual panel: the inline plan rows with a monthly and a yearly price button
 * each, the change confirm with its summary, invoices, payment
 * methods, cancellation, and the personal-org gate. Billing is
 * a team-org feature (`subscription:manage`, `teamOrganizationOnly`), so the
 * setup creates a team org via the API and hydrates the team-scoped session.
 */

const API = 'http://localhost:3000/api/v1';

/** The inline plan rows (settings-billing.md "Change plan"); each price is a button. */
function planRows(page: Page) {
  return page.getByTestId('billing-plans');
}

/** A price button that is not the plan in force — pressing it opens the change confirm. */
function otherPlanOption(page: Page) {
  return planRows(page)
    .locator('[data-testid^="billing-plan-option-"]:not([aria-pressed="true"])')
    .first();
}

/**
 * A paid price on another plan's row — what an upgrade presses. Free is left out: on a paid plan
 * its price opens the cancel confirm, not the change confirm; the current plan's other cycle is
 * left out too, since it keeps the "Current plan" mark on the same row.
 */
function otherPaidPlanOption(page: Page) {
  return planRows(page)
    .locator('[data-testid^="billing-plan-row-"]')
    .filter({ hasNot: page.getByTestId('billing-plan-current') })
    .locator('[data-testid^="billing-plan-option-"]')
    .filter({ hasNotText: /\$0(?![\d.,])/ })
    .first();
}

type TeamContext = {
  slug: string;
  subscribed: boolean;
  planCount: number;
  /** The app has a Stripe publishable key, so a subscription shows its invoices and cards. */
  stripe: boolean;
};

/** Why a subscription spec skips: no paid plan carries a Stripe sandbox price. */
const NO_PAID_SUBSCRIPTION =
  'no paid plan with a Stripe sandbox price — run `pnpm db:seed:stripe-catalog` in magnozy-be';

/** Why an invoices / payment-methods spec skips: the panel shows them only with Stripe. */
const NO_STRIPE_KEY =
  'the app has no Stripe publishable key (VITE_STRIPE_PUBLISHABLE_KEY), so a subscription shows no invoices or payment methods';

/**
 * Create a team org via the API, optionally subscribe it to the cheapest paid plan, then
 * hydrate the browser with the team-scoped token and land on its home (Today).
 * Returns `null` when the environment can't provision one (seat seed / Stripe).
 * `planCount` reflects the seeded plan catalog so plan-dependent specs can skip
 * gracefully when no plans exist in this environment.
 */
async function setUpTeamBilling(
  page: Page,
  playwright: PlaywrightWorkerArgs['playwright'],
  opts: { withSubscription: boolean },
): Promise<TeamContext | null> {
  const api = await playwright.request.newContext({ baseURL: 'http://localhost:3000' });
  try {
    const { accessToken } = await createSessionViaEmailCode(api);
    const { org, teamToken } = await createTeamOrganization(api, accessToken);
    if (!org) return null;

    // The plan catalog is public; read it up front so every spec knows whether
    // any plans are seeded (an empty catalog means the plan cards never render).
    const plansRes = await api.get(`${API}/billing/plans`);
    const plans = plansRes.ok()
      ? (
          (await plansRes.json()) as {
            data: Array<{ id: string; price_monthly: string }>;
          }
        ).data
      : [];

    let subscribed = false;
    if (opts.withSubscription) {
      // Free is the tier an organization with no subscription is on: magnozy-be refuses a
      // subscription to it (it has no provider price). The cheapest paid plan — priced in the
      // Stripe sandbox by magnozy-be's `pnpm db:seed:stripe-catalog` — is subscribed to, and
      // waits for its first payment.
      const paidPlan = plans
        .filter((p) => Number(p.price_monthly) > 0)
        .sort((a, b) => Number(a.price_monthly) - Number(b.price_monthly))[0];
      if (paidPlan) {
        const sub = await api.post(`${API}/billing/subscriptions`, {
          headers: bearerHeaders(teamToken, true),
          data: { plan_id: paidPlan.id, billing_cycle: 'monthly' },
        });
        subscribed = sub.ok();
      }
    }

    await gotoApp(page, '/login');
    await establishSessionInPage(page, teamToken);

    if (!org.slug) throw new Error('team org slug missing');
    await navigateInApp(page, `/organization/${org.slug}`);
    await expect(page.getByTestId('automations-page')).toBeVisible({ timeout: 15000 });
    return {
      slug: org.slug,
      subscribed,
      planCount: plans.length,
      stripe: await readAppStripeEnabled(page),
    };
  } finally {
    await api.dispose();
  }
}

test.describe('Billing & subscription', () => {
  test.beforeEach(async () => {
    test.skip(
      !(await verifyDatabaseConnection()),
      'DATABASE_URL must reach magnozy-be Postgres (mail_outbox + billing seed)',
    );
  });

  test('a team manager sees every plan as a row with its price buttons', async ({
    page,
    playwright,
  }) => {
    const ctx = await setUpTeamBilling(page, playwright, { withSubscription: false });
    test.skip(ctx === null, 'team org could not be provisioned in this environment');
    test.skip(ctx?.planCount === 0, 'no billing plans seeded in this environment');

    await openSettingsHash(page, 'organization', 'billing');

    await expect(page.getByTestId('settings-account-billing')).toBeVisible({
      timeout: 15000,
    });
    // a11y guard: the panel is a labelled region inside the settings dialog,
    // with the "Billing & plan" page heading exposed to assistive tech.
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(
      page
        .getByTestId('settings-account-billing')
        .getByRole('heading', { level: 1, name: 'Billing & plan' }),
    ).toBeVisible();

    // On Free: no renewal notice to give, and the plan in force is marked.
    await expect(page.getByTestId('billing-notice')).toHaveCount(0);
    await expect(planRows(page)).toBeVisible();
    await expect(page.getByTestId(/^billing-plan-row-pln_/).first()).toBeVisible();
    await expect(page.getByTestId('billing-plan-current')).toBeVisible();
    // Manager-only controls: every plan offers a monthly price button.
    await expect(
      planRows(page)
        .locator('[data-testid$="-monthly"][data-testid^="billing-plan-option-"]')
        .first(),
    ).toBeVisible();
  });

  test('a price press asks before it changes anything', async ({ page, playwright }) => {
    const ctx = await setUpTeamBilling(page, playwright, { withSubscription: false });
    test.skip(ctx === null, 'team org could not be provisioned in this environment');
    test.skip((ctx?.planCount ?? 0) < 2, 'fewer than two billing plans seeded');

    await openSettingsHash(page, 'organization', 'billing');
    await expect(planRows(page)).toBeVisible({ timeout: 15000 });

    // A price press opens the confirm — the new price, due today and the renewal.
    await otherPlanOption(page).click();
    const confirm = page.getByTestId('plan-change-confirm');
    await expect(confirm).toBeVisible();
    await expect(page.getByRole('alertdialog')).toBeVisible();

    // "Not now" closes it: nothing moved.
    await confirm.getByTestId('plan-change-confirm-cancel').click();
    await expect(confirm).toHaveCount(0);
    await expect(planRows(page)).toBeVisible();
  });

  test('a subscription surfaces summary, invoices, payment methods, and cancellation', async ({
    page,
    playwright,
  }) => {
    const ctx = await setUpTeamBilling(page, playwright, { withSubscription: true });
    test.skip(ctx === null, 'team org could not be provisioned in this environment');
    test.skip(!ctx?.subscribed, NO_PAID_SUBSCRIPTION);
    test.skip(!ctx?.stripe, NO_STRIPE_KEY);

    await openSettingsHash(page, 'organization', 'billing');

    await expect(planRows(page)).toBeVisible({ timeout: 15000 });
    // A subscribed org carries the dedicated sections.
    await expect(page.getByTestId('billing-invoices-card')).toBeVisible();
    await expect(page.getByTestId('billing-payment-methods-card')).toBeVisible();
    await expect(page.getByTestId('billing-cancellation-card')).toBeVisible();
  });

  test('cancelling a subscription runs the confirm flow without error', async ({
    page,
    playwright,
  }) => {
    const ctx = await setUpTeamBilling(page, playwright, { withSubscription: true });
    test.skip(ctx === null, 'team org could not be provisioned in this environment');
    test.skip(!ctx?.subscribed, NO_PAID_SUBSCRIPTION);

    await openSettingsHash(page, 'organization', 'billing');
    await expect(page.getByTestId('billing-cancellation-card')).toBeVisible({
      timeout: 15000,
    });

    const cancelButton = page.getByTestId('billing-cancel');
    test.skip(
      !(await cancelButton.isEnabled()),
      // The subscription waits for its first payment; only Stripe's webhook marks it paid, so
      // locally it needs `stripe listen --forward-to localhost:3000/api/v1/billing/webhook`.
      'subscription not cancellable yet: its first payment is unconfirmed (forward Stripe webhooks with `stripe listen`)',
    );

    await cancelButton.click();
    await expect(page.getByTestId('billing-cancel-dialog')).toBeVisible();
    // a11y guard: the destructive confirm is a labelled button.
    await page.getByRole('button', { name: 'Confirm cancellation' }).click();

    // The dialog closes and the panel stays healthy (no error toast / crash). Its plan header
    // stays; the cancellation card may not — with Stripe the subscription ends at the period's
    // end and the card stays, without it the backend ends it now and the card goes with it.
    await expect(page.getByTestId('billing-cancel-dialog')).toHaveCount(0);
    await expect(planRows(page)).toBeVisible();
  });

  test('switching plans updates the subscription (upgrade)', async ({
    page,
    playwright,
  }) => {
    const ctx = await setUpTeamBilling(page, playwright, { withSubscription: true });
    test.skip(ctx === null, 'team org could not be provisioned in this environment');
    test.skip(!ctx?.subscribed, NO_PAID_SUBSCRIPTION);

    await openSettingsHash(page, 'organization', 'billing');
    await expect(planRows(page)).toBeVisible({ timeout: 15000 });

    // The subscribed plan carries the "Current plan" mark (the top notice shows only for a trial
    // or a payment that needs action; an active plan's renewal date sits in the payment card).
    // A price press on another plan opens its confirm, whose button changes the subscription.
    // Depending on the Stripe config that lands as a trial, an active switch, or the in-app
    // payment step — each moves the "Current plan" mark.
    const current = page.getByTestId('billing-plan-current');
    await expect(current).toBeVisible();
    const beforeRow = await current
      .locator('xpath=ancestor::*[starts-with(@data-testid,"billing-plan-row-")]')
      .getAttribute('data-testid');
    const option = otherPaidPlanOption(page);
    test.skip((await option.count()) === 0, 'no other paid plan seeded to switch to');
    await option.click();
    const confirm = page.getByTestId('plan-change-confirm');
    await expect(confirm).toBeVisible();
    await confirm.getByTestId('plan-change-confirm-confirm').click();

    await expect(confirm).toHaveCount(0, { timeout: 20000 });
    await expect(
      page.getByTestId(beforeRow ?? '').getByTestId('billing-plan-current'),
    ).toHaveCount(0, { timeout: 20000 });
  });

  test('an invoice row links out to its hosted invoice when one exists', async ({
    page,
    playwright,
  }) => {
    const ctx = await setUpTeamBilling(page, playwright, { withSubscription: true });
    test.skip(ctx === null, 'team org could not be provisioned in this environment');
    test.skip(!ctx?.subscribed, NO_PAID_SUBSCRIPTION);
    test.skip(!ctx?.stripe, NO_STRIPE_KEY);

    await openSettingsHash(page, 'organization', 'billing');
    await expect(page.getByTestId('billing-invoices-card')).toBeVisible({
      timeout: 15000,
    });

    // The card frames the list before Stripe's answer arrives: decide on the table itself, once
    // the invoices have loaded — not on the card, which is up while they are still loading.
    await expect(page.getByTestId('billing-invoices-table')).toBeVisible({
      timeout: 15000,
    });
    const viewLink = page.getByTestId('billing-invoice-view').first();
    test.skip(
      !(await viewLink.isVisible()),
      'no invoice generated for this subscription',
    );
    // Opens the hosted invoice safely in a new tab.
    await expect(viewLink).toHaveAttribute('href', /^https?:\/\/.+/);
    await expect(viewLink).toHaveAttribute('target', '_blank');
    await expect(viewLink).toHaveAttribute('rel', /noopener/);
  });
});
