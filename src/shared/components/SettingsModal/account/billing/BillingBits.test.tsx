import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const B = SETTINGS_KEYS.panels.billing.page;

const {
  useEntitlementsMock,
  retryMock,
  notifyInfoMock,
  notifySuccessMock,
  notifyErrorMock,
  invalidateMock,
} = vi.hoisted(() => ({
  useEntitlementsMock: vi.fn(),
  retryMock: vi.fn(),
  notifyInfoMock: vi.fn(),
  notifySuccessMock: vi.fn(),
  notifyErrorMock: vi.fn(),
  invalidateMock: vi.fn(),
}));

vi.mock('@tanstack/react-query', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useQueryClient: () => ({ invalidateQueries: invalidateMock }),
}));

vi.mock(
  '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/index.ts',
  () => ({
    useSettingsEntitlements: useEntitlementsMock,
  }),
);
vi.mock('./retry-payment-api.ts', () => ({ retryPastDuePayment: retryMock }));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { info: notifyInfoMock, success: notifySuccessMock, error: notifyErrorMock },
}));

import {
  BillingDmsHero,
  BillingEmpty,
  BillingRetryPayment,
  BillingSection,
  BillingUpgradeBar,
} from './BillingBits.tsx';

beforeEach(() => {
  vi.resetAllMocks();
});

describe('BillingDmsHero', () => {
  it('renders nothing while the entitlements are not loaded', () => {
    useEntitlementsMock.mockReturnValue({ data: undefined });
    render(<BillingDmsHero />);
    expect(screen.queryByTestId('billing-dms-hero')).not.toBeInTheDocument();
  });

  it("shows this month's DMs and the plan", async () => {
    useEntitlementsMock.mockReturnValue({
      data: {
        features: null,
        plan: { id: 'pln_studio', name: 'Studio' },
        limits: { direct_messages: { used: 1234, resets_on: '2026-12-31' } },
      },
    });
    const { container } = render(<BillingDmsHero />);
    const hero = screen.getByTestId('billing-dms-hero');
    expect(hero).toHaveTextContent(copy(B.dmsLabel));
    expect(hero).toHaveTextContent('1,234');
    // Since when the count runs — a month before it starts again — and that no plan caps it.
    expect(hero).toHaveTextContent(/Sent by your automations since .*Nov/);
    expect(hero).toHaveTextContent(/no plan has a monthly cap/);
    expect(await axe(container)).toHaveNoViolations();
  });

  describe('the start day is a calendar day, whatever the time zone (#23)', () => {
    const heroWith = (resetsOn: string) => {
      useEntitlementsMock.mockReturnValue({
        data: {
          features: null,
          plan: { id: 'pln_creator', name: 'Creator' },
          limits: { direct_messages: { used: 3, resets_on: resetsOn } },
        },
      });
      render(<BillingDmsHero />);
      return screen.getByTestId('billing-dms-hero');
    };
    const deviceZone = process.env.TZ;

    afterEach(() => {
      useLocaleStore.setState({ formatLocale: 'en-US', timeZone: 'auto' });
      process.env.TZ = deviceZone;
    });

    it.each([
      'America/New_York',
      'America/Los_Angeles',
      'America/Sao_Paulo',
      'Europe/London',
      'Asia/Kolkata',
      // 12 hours and more east of UTC: noon UTC there is already the next day.
      'Pacific/Auckland',
      'Pacific/Kiritimati',
      'Etc/GMT-12',
    ])('says "since 1 Dec" in %s', (timeZone) => {
      useLocaleStore.setState({ formatLocale: 'en-GB', timeZone });
      const hero = heroWith('2027-01-01');
      expect(hero).toHaveTextContent('since 1 Dec');
      expect(hero).not.toHaveTextContent(/30 Nov|2 Dec/);
    });

    it.each(['America/Los_Angeles', 'Pacific/Kiritimati'])(
      "says 1 Dec on a device in %s with the device's own zone",
      (deviceTimeZone) => {
        process.env.TZ = deviceTimeZone;
        useLocaleStore.setState({ formatLocale: 'en-GB', timeZone: 'auto' });
        expect(heroWith('2027-01-01')).toHaveTextContent('since 1 Dec');
      },
    );

    it("holds the 31st to a shorter month's last day", () => {
      useLocaleStore.setState({ formatLocale: 'en-GB', timeZone: 'America/New_York' });
      expect(heroWith('2027-03-31')).toHaveTextContent('since 28 Feb');
    });

    it.each(['America/Los_Angeles', 'Pacific/Kiritimati', 'Europe/London'])(
      "shows the count's real first day when magnozy-be sends it (%s)",
      (timeZone) => {
        // A trial that started on 14 Feb and ends on 28 Feb: a month before resets_on says 28 Jan.
        useLocaleStore.setState({ formatLocale: 'en-GB', timeZone });
        useEntitlementsMock.mockReturnValue({
          data: {
            features: null,
            plan: { id: 'pln_creator', name: 'Creator' },
            limits: {
              direct_messages: {
                used: 3,
                resets_on: '2027-02-28',
                starts_on: '2027-02-14',
              },
            },
          },
        });
        render(<BillingDmsHero />);
        const hero = screen.getByTestId('billing-dms-hero');
        expect(hero).toHaveTextContent('since 14 Feb');
        expect(hero).not.toHaveTextContent(/28 Jan|13 Feb|15 Feb/);
      },
    );
  });

  it('says only that no plan caps DMs without a reset day', () => {
    useEntitlementsMock.mockReturnValue({
      data: { features: null, plan: { id: 'pln', name: 'Free' }, limits: {} },
    });
    render(<BillingDmsHero />);
    expect(screen.getByTestId('billing-dms-hero')).toHaveTextContent(copy(B.unlimited));
  });
});

const retryResult = (overrides: Record<string, unknown> = {}) => ({
  status: 'paid',
  invoiceId: 'in_1',
  nextActionUrl: null,
  failureMessage: null,
  ...overrides,
});

describe('BillingRetryPayment', () => {
  it('retries the payment, shows the busy label, then confirms it went through', async () => {
    let settle: ((value: unknown) => void) | undefined;
    retryMock.mockReturnValue(
      new Promise((resolve) => {
        settle = resolve;
      }),
    );
    const user = userEvent.setup();
    render(<BillingRetryPayment subscriptionId="sub_1" />);
    const button = screen.getByTestId('billing-retry-payment');
    expect(button).toHaveTextContent(copy(B.retry));
    await user.click(button);
    expect(retryMock).toHaveBeenCalledWith('sub_1');
    expect(await screen.findByText(copy(B.retrying))).toBeInTheDocument();
    settle?.(retryResult());
    expect(await screen.findByText(copy(B.retry))).toBeInTheDocument();
    expect(notifySuccessMock).toHaveBeenCalledWith(copy(B.retryPaid));
    expect(invalidateMock).toHaveBeenCalledWith({ queryKey: ['billing'] });
  });

  it("shows the server's refusal reason when the card is declined", async () => {
    retryMock.mockResolvedValue(
      retryResult({ status: 'failed', failureMessage: 'Your card was declined.' }),
    );
    render(<BillingRetryPayment subscriptionId="sub_1" />);
    await userEvent.click(screen.getByTestId('billing-retry-payment'));
    expect(notifyErrorMock).toHaveBeenCalledWith('Your card was declined.');
  });

  it('falls back to its own copy when a refusal carries no reason', async () => {
    retryMock.mockResolvedValue(retryResult({ status: 'failed' }));
    render(<BillingRetryPayment subscriptionId="sub_1" />);
    await userEvent.click(screen.getByTestId('billing-retry-payment'));
    expect(notifyErrorMock).toHaveBeenCalledWith(copy(B.retryFailed));
  });

  it("opens the card's confirm page when the bank asks for it", async () => {
    const tab = { opener: {} };
    const openSpy = vi.spyOn(globalThis, 'open').mockReturnValue(tab as Window);
    retryMock.mockResolvedValue(
      retryResult({
        status: 'requires_action',
        nextActionUrl: 'https://invoice.stripe.com/i/1',
      }),
    );
    render(<BillingRetryPayment subscriptionId="sub_1" />);
    await userEvent.click(screen.getByTestId('billing-retry-payment'));
    expect(openSpy).toHaveBeenCalledWith('https://invoice.stripe.com/i/1', '_blank');
    expect(tab.opener).toBeNull();
    expect(notifyInfoMock).toHaveBeenCalledWith(copy(B.retryConfirm));
    openSpy.mockRestore();
  });

  it('toasts a refused retry (not past due) through the error mapper', async () => {
    retryMock.mockRejectedValue(new Error('subscription_not_past_due'));
    render(<BillingRetryPayment subscriptionId="sub_1" />);
    await userEvent.click(screen.getByTestId('billing-retry-payment'));
    expect(notifyErrorMock).toHaveBeenCalledOnce();
    expect(notifySuccessMock).not.toHaveBeenCalled();
  });
});

describe('BillingUpgradeBar', () => {
  it('names the next plan and its monthly price, and upgrades on a press', async () => {
    const onUpgrade = vi.fn();
    render(<BillingUpgradeBar planName="Creator" price="$29" onUpgrade={onUpgrade} />);
    const bar = screen.getByTestId('billing-upgrade-bar');
    expect(bar).toHaveTextContent(copy(B.upName, { plan: 'Creator' }));
    expect(bar).toHaveTextContent(copy(B.upPrice, { price: '$29' }));
    await userEvent.click(screen.getByRole('button', { name: copy(B.upButton) }));
    expect(onUpgrade).toHaveBeenCalledOnce();
  });
});

describe('BillingSection and BillingEmpty', () => {
  it('heads a section and draws its dashed empty box', () => {
    render(
      <BillingSection title="Invoices" sub="Every charge." testId="section">
        <BillingEmpty title="None yet" sub="Later." testId="empty" />
      </BillingSection>,
    );
    expect(screen.getByRole('region', { name: 'Invoices' })).toBeInTheDocument();
    expect(screen.getByTestId('empty')).toHaveTextContent('None yetLater.');
  });
});
