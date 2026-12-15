import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent, { PointerEventsCheckLevel } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { BillingSubscription } from '@/shared/api/billing-contracts.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

const {
  useSubscriptionMock,
  useBillingPlansMock,
  selectPlanMutateAsync,
  useSelectBillingPlanMock,
  cancelMutateAsync,
  navigateMock,
  getPaymentSetupMock,
  notifyErrorMock,
  resumeMutate,
  cards,
  stripe,
} = vi.hoisted(() => ({
  useSubscriptionMock: vi.fn(),
  useBillingPlansMock: vi.fn(),
  selectPlanMutateAsync: vi.fn(),
  useSelectBillingPlanMock: vi.fn(),
  cancelMutateAsync: vi.fn(),
  navigateMock: vi.fn(),
  getPaymentSetupMock: vi.fn(),
  notifyErrorMock: vi.fn(),
  resumeMutate: vi.fn(),
  /** The saved cards the confirm reads its "Charged to" from. */
  cards: {
    list: [] as {
      id: string;
      brand: string;
      last4: string;
      expMonth: number;
      expYear: number;
      isDefault: boolean;
    }[],
  },
  /** Per-test Stripe switch — the payment step only exists when it is on. */
  stripe: { enabled: false, crash: false, cancellationCrashes: false },
}));

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
  useBlocker: () => ({ proceed: vi.fn(), reset: vi.fn(), status: 'idle' }),
}));

vi.mock('@/shared/billing/stripe-config.ts', () => ({
  isStripeEnabled: () => stripe.enabled,
}));

vi.mock('@/shared/notify/index.ts', () => ({
  notify: { error: notifyErrorMock, success: vi.fn(), info: vi.fn() },
}));

vi.mock('@/shared/components/StripePaymentForm/index.ts', () => ({
  StripePaymentForm: ({ onComplete }: { onComplete?: () => void }) => {
    if (stripe.crash) throw new Error('stripe elements exploded');
    return (
      <div data-testid="stripe-payment-form">
        <button type="button" data-testid="stripe-payment-complete" onClick={onComplete}>
          complete
        </button>
      </div>
    );
  },
}));

vi.mock(
  '@/shared/components/SettingsModal/account/BillingPaymentMethods/index.ts',
  () => ({
    BillingPaymentMethods: () => null,
  }),
);

vi.mock(
  '@/shared/components/SettingsModal/account/BillingInvoicesTable/index.ts',
  () => ({
    BillingInvoicesTable: () => null,
  }),
);

vi.mock(
  '@/shared/components/SettingsModal/account/BillingCancellationSection/index.ts',
  () => ({
    BillingCancellationSection: () => {
      if (stripe.cancellationCrashes) throw new Error('cancellation card exploded');
      return <div data-testid="billing-cancellation-card" />;
    },
    BillingCancelConfirm: ({ open }: { open: boolean }) =>
      open ? <div data-testid="billing-cancel-dialog" /> : null,
  }),
);

vi.mock('@/shared/hooks/useSubscription/index.ts', () => ({
  useSubscription: useSubscriptionMock,
  useBillingPlans: useBillingPlansMock,
  useSelectBillingPlan: useSelectBillingPlanMock,
  useCancelSubscription: () => ({
    mutate: vi.fn(),
    mutateAsync: cancelMutateAsync,
    isPending: false,
  }),
  useResumeSubscription: () => ({ mutate: resumeMutate, isPending: false }),
}));

vi.mock('@/shared/hooks/useBillingPaymentMethods/index.ts', () => ({
  useBillingPaymentMethods: () => ({ data: cards.list }),
}));

vi.mock('@/shared/api/billing-api.ts', () => ({
  getSubscriptionPaymentSetup: getPaymentSetupMock,
  // magnozy-be's change preview: a move between paid plans charges nothing at once.
  previewSubscriptionPlanChange: () =>
    Promise.resolve({
      planId: 'pln_plus',
      billingCycle: 'monthly',
      currency: 'usd',
      direction: 'down',
      takesEffect: 'period_end',
      takesEffectAt: '2026-12-01T00:00:00.000Z',
      amountDueNowCents: 0,
      recurringCents: 2900,
    }),
}));

import { AccountBillingPanel } from './AccountBillingPanel.tsx';

function renderPanel() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={client}>
      <AccountBillingPanel />
    </QueryClientProvider>,
  );
}

const PLANS = [
  {
    id: 'pln_free',
    name: 'Free',
    description: 'For getting started.',
    priceMonthly: 0,
    priceYearly: 0,
    currency: 'usd',
    isActive: true,
    seatLimit: 1,
    features: { audit_log: false },
  },
  {
    id: 'pln_plus',
    name: 'Plus',
    description: 'For small teams.',
    priceMonthly: 2900,
    priceYearly: 29000,
    currency: 'usd',
    isActive: true,
    seatLimit: 5,
    features: { audit_log: true },
  },
  {
    id: 'pln_pro',
    name: 'Pro',
    description: 'For growing teams.',
    priceMonthly: 9900,
    priceYearly: 99000,
    currency: 'usd',
    isActive: true,
    seatLimit: null,
    features: { audit_log: true },
  },
];

const SUB: BillingSubscription = {
  id: 'sub_test',
  planId: 'pln_free',
  status: 'active',
  billingCycle: 'monthly',
  currentPeriodStart: '2026-01-01T00:00:00.000Z',
  currentPeriodEnd: '2026-12-01T00:00:00.000Z',
  trialEnd: null,
  cancelAtPeriodEnd: false,
  canceledAt: null,
  provider: 'stripe',
  seatsTotal: 3,
  seatsUsed: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

/** Radix holds `pointer-events: none` on the page under a dialog; the checks are the subject elsewhere. */
function setupUser() {
  return userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
}

/** The price button of a plan, by cycle. */
function option(planId: string, cycle: 'monthly' | 'yearly' = 'monthly') {
  return screen.getByTestId(`billing-plan-option-${planId}-${cycle}`);
}

/** A price press opens its confirm; the confirm's primary runs the move. */
async function pickAndConfirm(
  user: ReturnType<typeof setupUser>,
  planId: string,
  cycle: 'monthly' | 'yearly' = 'monthly',
) {
  await user.click(option(planId, cycle));
  const confirm = await screen.findByTestId('plan-change-confirm');
  await user.click(within(confirm).getByTestId('plan-change-confirm-confirm'));
  return confirm;
}

function setCanManage(value: boolean) {
  useAuthStore.setState({
    user: { id: 'u', email: 'a@b.test', role: 'user' },
    isAuthenticated: true,
  });
  useOrganizationStore.setState({
    organizationType: value ? 'TEAM' : 'PERSONAL',
    permissions: value ? ['subscription:manage'] : [],
  });
}

function withSubscription(sub: BillingSubscription | null | undefined) {
  useSubscriptionMock.mockReturnValue({
    data: sub,
    isPending: false,
    isLoading: false,
    isError: false,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  // Here, not on a test's last line: a trailing reset never runs when its test FAILS,
  // and the next test would inherit `?payment_intent_client_secret=…`.
  window.history.replaceState({}, '', '/');
  stripe.enabled = false;
  stripe.crash = false;
  stripe.cancellationCrashes = false;
  cards.list = [];
  useOrganizationStore.getState().clearOrganization();
  useBillingPlansMock.mockReturnValue({
    data: PLANS,
    isPending: false,
    isLoading: false,
    isError: false,
  });
  useSelectBillingPlanMock.mockReturnValue({
    mutateAsync: selectPlanMutateAsync,
    isPending: false,
  });
});

describe('AccountBillingPanel', () => {
  it('shows a loading state', () => {
    useSubscriptionMock.mockReturnValue({
      data: undefined,
      isPending: true,
      isLoading: true,
      isError: false,
    });
    renderPanel();
    expect(screen.getByTestId('query-skeleton')).toBeInTheDocument();
  });

  /**
   * Billing is an ACCOUNT section, so a personal workspace reaches it — but
   * `subscription:read` is TEAM-owner only, so `useSubscription` sits at pending +
   * idle for ever there. The plans, which need no permission, must still show.
   */
  it('still renders the plans when the subscription may not be read', () => {
    useSubscriptionMock.mockReturnValue({
      data: undefined,
      isPending: true,
      isLoading: false,
      isError: false,
      fetchStatus: 'idle' as const,
    });
    renderPanel();
    expect(screen.queryByTestId('query-skeleton')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Change plan' })).toBeInTheDocument();
    expect(screen.getAllByTestId(/^billing-plan-row-/)).toHaveLength(3);
  });

  describe.each([null, undefined])('with no subscription (%s)', (sub) => {
    it('is on Free, and every dearer price is an upgrade', () => {
      withSubscription(sub);
      setCanManage(true);
      renderPanel();
      expect(screen.getByTestId('billing-plan-row-pln_free')).toHaveAttribute(
        'data-current',
        'true',
      );
      expect(option('pln_free')).toHaveAttribute('aria-pressed', 'true');
      expect(option('pln_free')).toHaveTextContent('Current plan');
      expect(option('pln_plus')).toHaveTextContent('Upgrade · a month');
      expect(option('pln_plus', 'yearly')).toHaveTextContent(
        'Upgrade · a month, yearly · save 17%',
      );
      // Free has one price only.
      expect(screen.queryByTestId('billing-plan-option-pln_free-yearly')).toBeNull();
      expect(screen.queryByTestId('billing-cancellation-card')).not.toBeInTheDocument();
    });
  });

  it('marks the plan and cycle in force, upgrades up and chooses down', () => {
    withSubscription({ ...SUB, planId: 'pln_plus' });
    setCanManage(true);
    renderPanel();
    expect(option('pln_plus')).toHaveAttribute('aria-pressed', 'true');
    expect(option('pln_plus', 'yearly')).toHaveAttribute('aria-pressed', 'false');
    expect(option('pln_pro')).toHaveTextContent('Upgrade · a month');
    expect(option('pln_free')).toHaveTextContent('Choose plan · free forever');
    // A paid plan has its Cancellation row.
    expect(screen.getByTestId('billing-cancellation-card')).toBeInTheDocument();
  });

  it('upgrades only from the confirm, which states the price, the card and the renewal', async () => {
    withSubscription(null);
    setCanManage(true);
    cards.list = [
      {
        id: 'pm_1',
        brand: 'visa',
        last4: '4242',
        expMonth: 8,
        expYear: 2028,
        isDefault: true,
      },
    ];
    selectPlanMutateAsync.mockResolvedValue({ ...SUB, planId: 'pln_plus' });
    const user = setupUser();
    renderPanel();

    await user.click(option('pln_plus'));
    expect(selectPlanMutateAsync).not.toHaveBeenCalled();
    const confirm = await screen.findByTestId('plan-change-confirm');
    expect(confirm).toHaveAccessibleName('Upgrade to Plus?');
    const summary = within(confirm).getByTestId('plan-change-summary');
    expect(summary).toHaveTextContent('New price$29 a month');
    expect(summary).toHaveTextContent('Due today$29');
    expect(summary).toHaveTextContent('Charged toVisa ending 4242');
    expect(summary).toHaveTextContent('Renews on');
    expect(within(confirm).getByTestId('plan-change-confirm-confirm')).toHaveTextContent(
      'Upgrade',
    );

    await user.click(within(confirm).getByTestId('plan-change-confirm-confirm'));
    expect(selectPlanMutateAsync).toHaveBeenCalledWith({
      planId: 'pln_plus',
      billingCycle: 'monthly',
      planName: expect.any(String),
    });
    await waitFor(() =>
      expect(screen.queryByTestId('plan-change-confirm')).not.toBeInTheDocument(),
    );
  });

  it('says a change between paid plans is prorated, and names the card to come', async () => {
    withSubscription({ ...SUB, planId: 'pln_pro' });
    setCanManage(true);
    const user = setupUser();
    renderPanel();
    await user.click(option('pln_plus'));
    const confirm = await screen.findByTestId('plan-change-confirm');
    expect(confirm).toHaveAccessibleName('Switch to Plus?');
    await waitFor(() =>
      expect(within(confirm).getByTestId('plan-change-summary')).toHaveTextContent(
        'Due todayOn your next invoice',
      ),
    );
    expect(within(confirm).getByTestId('plan-change-summary')).toHaveTextContent(
      'The card you add next',
    );
    expect(within(confirm).getByTestId('plan-change-confirm-confirm')).toHaveTextContent(
      'Choose plan',
    );
  });

  it('switches the billing cycle of the plan in force', async () => {
    withSubscription({ ...SUB, planId: 'pln_plus' });
    setCanManage(true);
    selectPlanMutateAsync.mockResolvedValue({ ...SUB, planId: 'pln_plus' });
    const user = setupUser();
    renderPanel();
    await user.click(option('pln_plus', 'yearly'));
    const confirm = await screen.findByTestId('plan-change-confirm');
    expect(confirm).toHaveAccessibleName('Switch to yearly billing?');
    await user.click(within(confirm).getByTestId('plan-change-confirm-confirm'));
    expect(selectPlanMutateAsync).toHaveBeenCalledWith({
      planId: 'pln_plus',
      billingCycle: 'yearly',
      planName: expect.any(String),
    });
  });

  it('does nothing on the price in force, and Not now changes nothing', async () => {
    withSubscription({ ...SUB, planId: 'pln_plus' });
    setCanManage(true);
    const user = setupUser();
    renderPanel();
    await user.click(option('pln_plus'));
    expect(screen.queryByTestId('plan-change-confirm')).not.toBeInTheDocument();

    await user.click(option('pln_pro'));
    const confirm = await screen.findByTestId('plan-change-confirm');
    await user.click(within(confirm).getByTestId('plan-change-confirm-cancel'));
    await waitFor(() =>
      expect(screen.queryByTestId('plan-change-confirm')).not.toBeInTheDocument(),
    );
    expect(selectPlanMutateAsync).not.toHaveBeenCalled();
  });

  it('moves to Free through the cancel confirm', async () => {
    withSubscription({ ...SUB, planId: 'pln_plus' });
    setCanManage(true);
    const user = setupUser();
    renderPanel();
    await user.click(option('pln_free'));
    expect(screen.getByTestId('billing-cancel-dialog')).toBeInTheDocument();
    expect(screen.queryByTestId('plan-change-confirm')).not.toBeInTheDocument();
  });

  it('reads a plan set to end as "ends … · tap to keep", and keeps it on a press', async () => {
    withSubscription({ ...SUB, planId: 'pln_plus', cancelAtPeriodEnd: true });
    setCanManage(true);
    const user = setupUser();
    renderPanel();
    expect(option('pln_plus')).toHaveTextContent(/ends .*Dec.* · tap to keep/);
    expect(option('pln_free')).toHaveTextContent(/starts .*Dec/);
    await user.click(option('pln_plus'));
    expect(resumeMutate).toHaveBeenCalledWith('sub_test');
    // Free is already where it is heading: nothing to confirm.
    await user.click(option('pln_free'));
    expect(screen.queryByTestId('billing-cancel-dialog')).not.toBeInTheDocument();
  });

  it('lets a member read the prices but press none', () => {
    withSubscription(SUB);
    setCanManage(false);
    renderPanel();
    for (const button of screen.getAllByTestId(/^billing-plan-option-/)) {
      expect(button).toBeDisabled();
    }
    expect(screen.queryByTestId('billing-upgrade-bar')).not.toBeInTheDocument();
  });

  it('offers the next plan up on the phone bar, and none from the top plan', async () => {
    withSubscription(null);
    setCanManage(true);
    const user = setupUser();
    const { unmount } = renderPanel();
    const bar = screen.getByTestId('billing-upgrade-bar');
    expect(bar).toHaveTextContent('Plus plan');
    expect(bar).toHaveTextContent('$29 a month');
    await user.click(within(bar).getByTestId('billing-upgrade-compare'));
    expect(await screen.findByTestId('plan-change-confirm')).toHaveAccessibleName(
      'Upgrade to Plus?',
    );
    unmount();

    withSubscription({ ...SUB, planId: 'pln_pro' });
    renderPanel();
    expect(screen.queryByTestId('billing-upgrade-bar')).not.toBeInTheDocument();
  });

  it('strips Stripe return params through the router after a succeeded redirect', () => {
    window.history.replaceState(
      {},
      '',
      '/organization/acme/dashboard?payment_intent_client_secret=pi_secret&redirect_status=succeeded#settings/organization/billing',
    );
    withSubscription(SUB);
    setCanManage(true);
    renderPanel();
    // `hash: true`: this panel lives in the settings HASH modal; without it the
    // router dropped `#settings/…` and the modal closed after 3DS.
    expect(navigateMock).toHaveBeenCalledWith(
      expect.objectContaining({ to: '.', replace: true, hash: true }),
    );
    const updater = navigateMock.mock.calls.at(-1)?.[0]?.search as (
      prev: Record<string, unknown>,
    ) => Record<string, unknown>;
    expect(
      updater({ payment_intent_client_secret: 'pi_secret', tab: 'billing' }),
    ).toEqual({ tab: 'billing' });
  });

  it('keeps the settings hash when the in-page payment form completes', async () => {
    stripe.enabled = true;
    window.history.replaceState(
      {},
      '',
      '/organization/acme/dashboard?payment_intent_client_secret=pi_secret#settings/organization/billing',
    );
    withSubscription(SUB);
    setCanManage(true);
    const user = userEvent.setup();
    renderPanel();
    navigateMock.mockClear();

    await user.click(await screen.findByTestId('stripe-payment-complete'));

    expect(navigateMock).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith(
      expect.objectContaining({ to: '.', replace: true, hash: true }),
    );
  });

  it('spins only the price that was pressed', async () => {
    withSubscription(null);
    setCanManage(true);
    // Never settles: the busy state is the subject.
    selectPlanMutateAsync.mockReturnValue(new Promise(() => {}));
    const user = setupUser();
    renderPanel();

    await pickAndConfirm(user, 'pln_pro');

    expect(screen.getByTestId('plan-change-confirm-confirm')).toHaveAttribute(
      'aria-busy',
      'true',
    );
    expect(screen.getByTestId('plan-change-confirm-cancel')).toBeDisabled();
    expect(option('pln_pro')).toHaveAttribute('aria-busy', 'true');
    expect(option('pln_plus')).toBeDisabled();
    expect(option('pln_plus')).not.toHaveAttribute('aria-busy');
  });

  it('says so when the payment step cannot be started', async () => {
    stripe.enabled = true;
    withSubscription(null);
    setCanManage(true);
    selectPlanMutateAsync.mockResolvedValue({
      ...SUB,
      planId: 'pln_pro',
      status: 'incomplete',
    });
    getPaymentSetupMock.mockRejectedValue(new Error('stripe is down'));
    const user = setupUser();
    renderPanel();

    await pickAndConfirm(user, 'pln_pro');

    await waitFor(() => expect(notifyErrorMock).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId('billing-payment-card')).not.toBeInTheDocument();
    // The plan change went through, so the confirm closes — not a dead end.
    await waitFor(() =>
      expect(screen.queryByTestId('plan-change-confirm')).not.toBeInTheDocument(),
    );
    expect(option('pln_plus')).toBeEnabled();
  });

  it('keeps the confirm open and says the payment failed, with no unhandled rejection', async () => {
    const rejections: unknown[] = [];
    const onRejection = (reason: unknown) => rejections.push(reason);
    process.on('unhandledRejection', onRejection);

    withSubscription(SUB);
    setCanManage(true);
    selectPlanMutateAsync.mockRejectedValue(new Error('card declined'));
    const user = setupUser();
    renderPanel();

    await pickAndConfirm(user, 'pln_pro');
    expect(await screen.findByTestId('plan-change-failed')).toHaveTextContent(
      "Payment didn't go through. Try another card.",
    );
    await waitFor(() =>
      expect(screen.getByTestId('plan-change-confirm-confirm')).toBeEnabled(),
    );
    await new Promise((resolve) => setTimeout(resolve, 20));

    process.off('unhandledRejection', onRejection);
    expect(rejections).toEqual([]);
  });

  it('contains a crash in the payment form to that card', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    stripe.enabled = true;
    stripe.crash = true;
    window.history.replaceState(
      {},
      '',
      '/organization/acme/dashboard?payment_intent_client_secret=pi_secret',
    );
    withSubscription(SUB);
    setCanManage(true);
    renderPanel();

    expect(await screen.findByTestId('billing-payment-form-error')).toBeInTheDocument();
    expect(screen.getByTestId('billing-plans')).toBeInTheDocument();
    consoleError.mockRestore();
  });

  it('contains a crash in the cancellation card to that card', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    stripe.cancellationCrashes = true;
    withSubscription({ ...SUB, planId: 'pln_plus' });
    setCanManage(true);
    renderPanel();

    expect(await screen.findByTestId('billing-cancellation-error')).toBeInTheDocument();
    expect(screen.getByTestId('billing-plans')).toBeInTheDocument();
    consoleError.mockRestore();
  });
});
