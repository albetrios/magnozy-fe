import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { SEEDED_PLANS, subscriptionFixture } from './billing-plan.fixtures.ts';
import { BillingPlanRows } from './BillingPlanRows.tsx';
import { sortPlansForComparison } from './plan-comparison.ts';

const SORTED = sortPlansForComparison(SEEDED_PLANS);

function renderRows(props: Partial<Parameters<typeof BillingPlanRows>[0]> = {}) {
  const onPick = vi.fn();
  const view = render(
    <BillingPlanRows
      sorted={SORTED}
      current={SORTED[0] ?? null}
      subscription={null}
      canManage
      pending={null}
      onPick={onPick}
      {...props}
    />,
  );
  return { ...view, onPick };
}

describe('BillingPlanRows', () => {
  it('draws every plan with its name, tagline, tags and prices', async () => {
    const { container } = renderRows();
    expect(screen.getByRole('heading', { name: 'Change plan' })).toBeInTheDocument();
    const rows = screen.getAllByTestId(/^billing-plan-row-/);
    expect(rows).toHaveLength(4);
    const free = screen.getByTestId('billing-plan-row-pln_free');
    expect(free).toHaveAttribute('data-current', 'true');
    expect(within(free).getByTestId('billing-plan-current')).toHaveTextContent(
      'Current plan',
    );
    const starter = screen.getByTestId('billing-plan-row-pln_starter');
    expect(starter).toHaveTextContent('Everything in Free');
    expect(
      within(starter).getByRole('group', { name: 'Starter prices' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('billing-price-note')).toHaveTextContent('Prices in USD');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('hands the pressed price to its caller', async () => {
    const user = userEvent.setup();
    const { onPick } = renderRows();
    await user.click(screen.getByTestId('billing-plan-option-pln_growth-yearly'));
    expect(onPick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'pln_growth' }),
      expect.objectContaining({ cycle: 'yearly' }),
    );
  });

  it('names each price with its plan, and says which is current', () => {
    renderRows({
      current: SORTED[1] ?? null,
      subscription: subscriptionFixture({ planId: 'pln_starter' }),
    });
    expect(
      screen.getByTestId('billing-plan-option-pln_starter-monthly'),
    ).toHaveAccessibleName('Starter, $10 Current plan');
  });

  it('marks the waiting price busy and holds the rest', () => {
    renderRows({
      pending: {
        planId: 'pln_growth',
        cycle: 'monthly',
        monthlyCents: 3000,
        periodCents: 3000,
        savingsPercent: null,
      },
    });
    expect(screen.getByTestId('billing-plan-option-pln_growth-monthly')).toHaveAttribute(
      'aria-busy',
      'true',
    );
    expect(screen.getByTestId('billing-plan-option-pln_pro-monthly')).toBeDisabled();
  });
});
