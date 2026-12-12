import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const B = SETTINGS_KEYS.panels.billing.page;

const { useEntitlementsMock, retryMock, notifyInfoMock } = vi.hoisted(() => ({
  useEntitlementsMock: vi.fn(),
  retryMock: vi.fn(),
  notifyInfoMock: vi.fn(),
}));

vi.mock(
  '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/index.ts',
  () => ({
    useSettingsEntitlements: useEntitlementsMock,
  }),
);
vi.mock('./retry-payment-api.ts', () => ({ retryPastDuePayment: retryMock }));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { info: notifyInfoMock, success: vi.fn(), error: vi.fn() },
}));

import {
  BillingDmsHero,
  BillingRetryPayment,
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
    expect(hero).toHaveTextContent('Studio');
    expect(hero).toHaveTextContent(copy(B.unlimited));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('falls back to the no-date line without a reset day', () => {
    useEntitlementsMock.mockReturnValue({
      data: { features: null, plan: { id: 'pln', name: 'Free' }, limits: {} },
    });
    render(<BillingDmsHero />);
    expect(screen.getByTestId('billing-dms-hero')).toHaveTextContent(
      copy(B.dmsSubNoDate, { plan: 'Free' }),
    );
  });
});

describe('BillingRetryPayment', () => {
  it('retries the payment, shows the busy label, then confirms', async () => {
    let settle: () => void = () => undefined;
    retryMock.mockReturnValue(
      new Promise<void>((resolve) => {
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
    settle();
    expect(await screen.findByText(copy(B.retry))).toBeInTheDocument();
    expect(notifyInfoMock).toHaveBeenCalledWith(copy(B.retrySent));
  });
});

describe('BillingUpgradeBar', () => {
  it('opens the plan comparison', async () => {
    const onCompare = vi.fn();
    render(<BillingUpgradeBar onCompare={onCompare} />);
    expect(screen.getByTestId('billing-upgrade-bar')).toHaveTextContent(
      copy(B.upgradeBar),
    );
    await userEvent.click(screen.getByRole('button', { name: copy(B.comparePlans) }));
    expect(onCompare).toHaveBeenCalledOnce();
  });
});
