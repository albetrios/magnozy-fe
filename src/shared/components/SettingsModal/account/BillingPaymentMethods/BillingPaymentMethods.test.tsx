import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent, { PointerEventsCheckLevel } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

const {
  navigateMock,
  createPaymentMethodSetupMock,
  notifyErrorMock,
  notifySuccessMock,
  removeMock,
  makeDefaultMock,
  methods,
  stripeForm,
} = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  notifySuccessMock: vi.fn(),
  removeMock: vi.fn(),
  makeDefaultMock: vi.fn(),
  methods: {
    list: [] as {
      id: string;
      brand: string;
      last4: string;
      expMonth: number;
      expYear: number;
      isDefault: boolean;
    }[],
  },
  createPaymentMethodSetupMock: vi.fn(),
  notifyErrorMock: vi.fn(),
  /** Per-test switch for the third-party card form. */
  stripeForm: { crashes: false },
}));

vi.mock('@/shared/notify/index.ts', () => ({
  notify: { error: notifyErrorMock, success: notifySuccessMock, info: vi.fn() },
}));

vi.mock('@/shared/components/StripePaymentForm/index.ts', () => ({
  StripePaymentForm: () => {
    if (stripeForm.crashes) throw new Error('stripe elements exploded');
    return <div data-testid="stripe-payment-form" />;
  },
}));

vi.mock('@/shared/api/billing-api.ts', () => ({
  createPaymentMethodSetup: createPaymentMethodSetupMock,
}));

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('@/shared/billing/stripe-config.ts', () => ({
  isStripeEnabled: () => true,
}));

vi.mock('@/shared/hooks/useBillingPaymentMethods/index.ts', () => ({
  useBillingPaymentMethods: () => ({
    data: methods.list,
    isPending: false,
    isLoading: false,
    isError: false,
  }),
}));

vi.mock('./payment-methods-api.ts', () => ({
  removePaymentMethod: removeMock,
  makeDefaultPaymentMethod: makeDefaultMock,
}));

const VISA = {
  id: 'pm_1',
  brand: 'visa',
  last4: '4242',
  expMonth: 8,
  expYear: 2028,
  isDefault: true,
};
const MASTERCARD = {
  id: 'pm_2',
  brand: 'mastercard',
  last4: '5454',
  expMonth: 11,
  expYear: 2027,
  isDefault: false,
};

import { BillingPaymentMethods } from './BillingPaymentMethods.tsx';

function renderMethods(paidPlan: { name: string; renewsOn: string } | null = null) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={client}>
      <BillingPaymentMethods canManage paidPlan={paidPlan} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  methods.list = [VISA];
  removeMock.mockReset();
  makeDefaultMock.mockReset();
  notifySuccessMock.mockClear();
});

afterEach(() => {
  navigateMock.mockClear();
  createPaymentMethodSetupMock.mockReset();
  notifyErrorMock.mockClear();
  stripeForm.crashes = false;
  window.history.replaceState({}, '', '/');
});

describe('BillingPaymentMethods', () => {
  it('has no accessibility violations', async () => {
    const { container } = renderMethods();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('lists each card as the design writes it: name, Default, expiry, Remove', () => {
    methods.list = [VISA, MASTERCARD];
    renderMethods();
    const visa = screen.getByTestId('billing-payment-method-pm_1');
    expect(visa).toHaveTextContent('Visa ending 4242');
    expect(visa).toHaveTextContent('Default');
    expect(visa).toHaveTextContent('Expires 08/28');
    expect(within(visa).queryByTestId('billing-payment-method-default')).toBeNull();
    expect(
      within(visa).getByTestId('billing-payment-method-remove'),
    ).toHaveAccessibleName('Remove Visa ending 4242');
    const mastercard = screen.getByTestId('billing-payment-method-pm_2');
    expect(
      within(mastercard).getByTestId('billing-payment-method-default'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('billing-add-payment-method')).toBeInTheDocument();
  });

  it('makes a card the default through its route', async () => {
    methods.list = [VISA, MASTERCARD];
    makeDefaultMock.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderMethods();
    await user.click(screen.getByTestId('billing-payment-method-default'));
    expect(makeDefaultMock).toHaveBeenCalledWith('pm_2');
    await waitFor(() =>
      expect(notifySuccessMock).toHaveBeenCalledWith('Default card updated'),
    );
  });

  it('removes the default card after its confirm, and names the new default', async () => {
    methods.list = [VISA, MASTERCARD];
    removeMock.mockResolvedValue(undefined);
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
    renderMethods();
    await user.click(
      within(screen.getByTestId('billing-payment-method-pm_1')).getByTestId(
        'billing-payment-method-remove',
      ),
    );
    const dialog = await screen.findByTestId('billing-remove-card-dialog');
    expect(dialog).toHaveAccessibleName('Remove Visa ending 4242?');
    expect(dialog).toHaveTextContent('Your other card becomes the default.');
    await user.click(within(dialog).getByTestId('billing-remove-card-dialog-confirm'));
    expect(removeMock).toHaveBeenCalledWith('pm_1');
    await waitFor(() =>
      expect(notifySuccessMock).toHaveBeenCalledWith(
        'Card removed. Mastercard ending 5454 is now your default.',
      ),
    );
  });

  it('keeps the confirm open and says why when the remove fails', async () => {
    removeMock.mockRejectedValue(new Error('not found'));
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
    renderMethods();
    await user.click(screen.getByTestId('billing-payment-method-remove'));
    const dialog = await screen.findByTestId('billing-remove-card-dialog');
    await user.click(within(dialog).getByTestId('billing-remove-card-dialog-confirm'));
    await waitFor(() => expect(notifyErrorMock).toHaveBeenCalled());
    expect(screen.getByTestId('billing-remove-card-dialog')).toBeInTheDocument();
    expect(notifySuccessMock).not.toHaveBeenCalled();
  });

  it('keeps the last card on a paid plan, and offers to add another', async () => {
    createPaymentMethodSetupMock.mockResolvedValue({ clientSecret: 'seti_secret' });
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
    renderMethods({ name: 'Creator', renewsOn: '2026-12-20T00:00:00.000Z' });
    await user.click(screen.getByTestId('billing-payment-method-remove'));
    const dialog = await screen.findByTestId('billing-keep-card-dialog');
    expect(dialog).toHaveAccessibleName('Keep one card on file');
    expect(dialog).toHaveTextContent(/Your Creator plan renews on .*Dec/);
    await user.click(within(dialog).getByTestId('billing-keep-card-dialog-confirm'));
    expect(removeMock).not.toHaveBeenCalled();
    expect(createPaymentMethodSetupMock).toHaveBeenCalledTimes(1);
    expect(await screen.findByTestId('stripe-payment-form')).toBeInTheDocument();
  });

  it('shows the dashed empty box when there are no cards', () => {
    methods.list = [];
    renderMethods();
    expect(screen.getByTestId('billing-payment-methods-empty')).toHaveTextContent(
      'No payment methods on file yet',
    );
  });

  it('strips Stripe setup-intent return params through the router', () => {
    window.history.replaceState(
      {},
      '',
      '/organization/acme/dashboard?setup_intent_client_secret=si_secret&redirect_status=succeeded#settings/organization/billing',
    );
    renderMethods();

    // `hash: true` — this card lives in the settings HASH modal; dropping the
    // hash here closed the modal right after a card was saved.
    expect(navigateMock).toHaveBeenCalledWith(
      expect.objectContaining({ to: '.', replace: true, hash: true }),
    );
    const updater = navigateMock.mock.calls.at(-1)?.[0]?.search as (
      prev: Record<string, unknown>,
    ) => Record<string, unknown>;
    expect(
      updater({ setup_intent_client_secret: 'si_secret', redirect_status: 'succeeded' }),
    ).toEqual({});
  });

  it('says a card was added when the user comes back from Stripe', async () => {
    window.history.replaceState(
      {},
      '',
      '/organization/acme/automations?setup_intent_client_secret=si_secret&redirect_status=succeeded#settings/organization/billing',
    );
    renderMethods();
    await waitFor(() =>
      expect(notifySuccessMock).toHaveBeenCalledWith('Card added', {
        id: 'billing-card-added',
      }),
    );
  });

  it('shows the empty box, and no add button, when payments are off', () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    });
    const { queryByTestId, getByTestId } = render(
      <QueryClientProvider client={client}>
        <BillingPaymentMethods enabled={false} canManage />
      </QueryClientProvider>,
    );
    // Never a stuck skeleton: the section reads empty, and nothing offers a card form.
    expect(getByTestId('billing-payment-methods-empty')).toBeInTheDocument();
    expect(queryByTestId('billing-add-payment-method')).not.toBeInTheDocument();
  });

  // A second click before React re-renders would open a second Stripe setup
  // intent — `disabled={isAdding}` cannot land in that frame.
  it('opens only one Stripe setup intent when the add button is double-clicked', async () => {
    let release: ((value: { clientSecret: string | null }) => void) | undefined;
    createPaymentMethodSetupMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          release = resolve;
        }),
    );

    renderMethods();
    const button = screen.getByTestId('billing-add-payment-method');
    // Dispatched inside ONE act() batch, so React has not re-rendered between
    // them and `disabled={isAdding}` has not reached the DOM yet — the real
    // double-click window. fireEvent flushes after each call, so it cannot
    // reproduce this.
    act(() => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(createPaymentMethodSetupMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      release?.({ clientSecret: null });
    });
    expect(createPaymentMethodSetupMock).toHaveBeenCalledTimes(1);
  });

  // ── SET-17: a failed setup is news, not silence ──────────────────────────

  it('says so when the setup call fails, instead of just re-enabling', async () => {
    // Regression: try/finally with no catch. The button came back to life and
    // that was the entire feedback — identical to a click that did nothing.
    createPaymentMethodSetupMock.mockRejectedValue(new Error('stripe is down'));
    renderMethods();

    await act(async () => {
      screen
        .getByTestId('billing-add-payment-method')
        .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(notifyErrorMock).toHaveBeenCalledTimes(1);
    expect(notifyErrorMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ id: 'billing-add-payment-method' }),
    );
    expect(screen.getByTestId('billing-add-payment-method')).toBeEnabled();
  });

  it('still reports the failure when the panel was closed mid-request', async () => {
    // The request outlives the card when the user closes Settings. State must
    // not be written into a component that is gone — but the news still travels.
    let reject: ((reason: Error) => void) | undefined;
    createPaymentMethodSetupMock.mockImplementation(
      () =>
        new Promise((_resolve, rejectFn) => {
          reject = rejectFn;
        }),
    );
    const { unmount } = renderMethods();

    act(() => {
      screen
        .getByTestId('billing-add-payment-method')
        .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    unmount();

    await act(async () => {
      reject?.(new Error('stripe is down'));
    });

    expect(notifyErrorMock).toHaveBeenCalledTimes(1);
  });

  it('reports a 200 that carries no client secret', async () => {
    createPaymentMethodSetupMock.mockResolvedValue({ clientSecret: null });
    renderMethods();

    await act(async () => {
      screen
        .getByTestId('billing-add-payment-method')
        .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(notifyErrorMock).toHaveBeenCalledTimes(1);
  });

  it('contains a crash in the card form to that form', async () => {
    // Stripe Elements is third-party and mounts an iframe: a throw in there
    // must cost the form, not the payment-methods card around it.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    stripeForm.crashes = true;
    window.history.replaceState(
      {},
      '',
      '/dashboard?setup_intent_client_secret=si_secret',
    );
    renderMethods();

    expect(await screen.findByTestId('billing-payment-form-error')).toBeInTheDocument();
    expect(screen.getByTestId('billing-payment-methods-card')).toBeInTheDocument();
    consoleError.mockRestore();
  });
});
