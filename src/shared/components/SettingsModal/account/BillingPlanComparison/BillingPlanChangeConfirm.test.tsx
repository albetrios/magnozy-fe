import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent, { PointerEventsCheckLevel } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import type {
  BillingPaymentMethod,
  BillingSubscription,
} from '@/shared/api/billing-contracts.ts';

import { SEEDED_PLANS, subscriptionFixture } from './billing-plan.fixtures.ts';
import { BillingPlanChangeConfirm, type PlanMove } from './BillingPlanChangeConfirm.tsx';
import { sortPlansForComparison } from './plan-comparison.ts';

const SORTED = sortPlansForComparison(SEEDED_PLANS);
const VISA: BillingPaymentMethod = {
  id: 'pm_1',
  brand: 'visa',
  last4: '4242',
  expMonth: 8,
  expYear: 2028,
  isDefault: true,
};

function renderConfirm(
  props: Partial<{
    move: PlanMove | null;
    subscription: BillingSubscription | null;
    defaultCard: BillingPaymentMethod | null;
    failed: boolean;
    onConfirm: () => Promise<boolean>;
  }> = {},
) {
  const onConfirm = props.onConfirm ?? vi.fn().mockResolvedValue(true);
  const onDismiss = vi.fn();
  const view = render(
    <BillingPlanChangeConfirm
      move={
        props.move === undefined
          ? { move: 'upgrade', planId: 'pln_growth', cycle: 'monthly' }
          : props.move
      }
      sorted={SORTED}
      subscription={props.subscription === undefined ? null : props.subscription}
      defaultCard={props.defaultCard === undefined ? VISA : props.defaultCard}
      failed={props.failed ?? false}
      onConfirm={onConfirm}
      onDismiss={onDismiss}
    />,
  );
  return { ...view, onConfirm, onDismiss };
}

const dialog = () => screen.getByTestId('plan-change-confirm');
const summary = () => screen.getByTestId('plan-change-summary');

describe('BillingPlanChangeConfirm', () => {
  it('stays closed without a move', () => {
    renderConfirm({ move: null });
    expect(screen.queryByTestId('plan-change-confirm')).not.toBeInTheDocument();
  });

  it('a first plan: what is paid today, then per month, charged to the card on file', async () => {
    renderConfirm();
    expect(dialog()).toHaveAccessibleName('Upgrade to Growth?');
    expect(dialog()).toHaveTextContent(
      "You'll pay $30 today, then $30 per month. You can switch plans again any time.",
    );
    expect(summary()).toHaveTextContent('New price$30 a month');
    expect(summary()).toHaveTextContent('Due today$30');
    expect(summary()).toHaveTextContent('Charged toVisa ending 4242');
    expect(summary()).toHaveTextContent('Renews on');
    expect(summary()).not.toHaveTextContent('Credit for unused time');
    expect(within(dialog()).getByTestId('plan-change-confirm-confirm')).toHaveTextContent(
      'Upgrade',
    );
    expect(within(dialog()).getByTestId('plan-change-confirm-cancel')).toHaveTextContent(
      'Not now',
    );
    expect(await axe(dialog())).toHaveNoViolations();
  });

  it('a yearly price reads per year, and its renewal carries the year', () => {
    renderConfirm({ move: { move: 'upgrade', planId: 'pln_growth', cycle: 'yearly' } });
    expect(summary()).toHaveTextContent('New price$300 a year');
    expect(summary()).toHaveTextContent(/Renews on.*\d{4}/);
  });

  it('a change between paid plans: prorated on the next invoice, renewing with the period', () => {
    renderConfirm({
      move: { move: 'switch', planId: 'pln_starter', cycle: 'monthly' },
      subscription: subscriptionFixture({ planId: 'pln_growth' }),
      defaultCard: null,
    });
    expect(dialog()).toHaveAccessibleName('Switch to Starter?');
    expect(summary()).toHaveTextContent('Due todayOn your next invoice');
    expect(summary()).toHaveTextContent('Charged toThe card you add next');
    expect(summary()).toHaveTextContent(/Renews on.*Nov/);
    expect(within(dialog()).getByTestId('plan-change-confirm-confirm')).toHaveTextContent(
      'Choose plan',
    );
  });

  it('a change of cycle is "Switch billing"', () => {
    renderConfirm({
      move: { move: 'cycle', planId: 'pln_starter', cycle: 'yearly' },
      subscription: subscriptionFixture(),
    });
    expect(dialog()).toHaveAccessibleName('Switch to yearly billing?');
    expect(within(dialog()).getByTestId('plan-change-confirm-confirm')).toHaveTextContent(
      'Switch billing',
    );
  });

  it('warns about the members a smaller plan cannot seat', () => {
    renderConfirm({
      move: { move: 'switch', planId: 'pln_starter', cycle: 'monthly' },
      subscription: subscriptionFixture({ planId: 'pln_growth', seatsUsed: 8 }),
    });
    expect(screen.getByTestId('plan-change-seat-warning')).toBeInTheDocument();
  });

  it('runs the move from its primary, and stays open when it did not go through', async () => {
    const onConfirm = vi.fn().mockResolvedValue(false);
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
    const { rerender, onDismiss } = renderConfirm({ onConfirm });
    await user.click(within(dialog()).getByTestId('plan-change-confirm-confirm'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(within(dialog()).getByTestId('plan-change-confirm-confirm')).toBeEnabled(),
    );
    expect(onDismiss).not.toHaveBeenCalled();

    rerender(
      <BillingPlanChangeConfirm
        move={{ move: 'upgrade', planId: 'pln_growth', cycle: 'monthly' }}
        sorted={SORTED}
        subscription={null}
        defaultCard={VISA}
        failed
        onConfirm={onConfirm}
        onDismiss={onDismiss}
      />,
    );
    expect(screen.getByTestId('plan-change-failed')).toHaveTextContent(
      "Payment didn't go through. Try another card.",
    );
  });

  it('Not now dismisses', async () => {
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
    const { onDismiss, onConfirm } = renderConfirm();
    await user.click(within(dialog()).getByTestId('plan-change-confirm-cancel'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
