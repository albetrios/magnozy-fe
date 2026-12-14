import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  entitlements: undefined as unknown,
  access: { state: 'active', graceEndsAt: null } as {
    state: 'active' | 'grace' | 'read_only';
    graceEndsAt: string | null;
  },
  subscription: { isSuccess: true, data: null as unknown },
  plans: undefined as unknown,
  canManage: true,
}));
vi.mock(
  '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/useSettingsEntitlements.ts',
  () => ({ useSettingsEntitlements: () => ({ data: state.entitlements }) }),
);
vi.mock('@/shared/hooks/usePlanAccess/index.ts', () => ({
  usePlanAccess: () => state.access,
}));
vi.mock('@/shared/hooks/useSubscription/index.ts', () => ({
  useSubscription: () => state.subscription,
  useBillingPlans: () => ({ data: state.plans }),
}));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => state.canManage }));

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PlanCard } from './PlanCard.tsx';

const FREE = {
  plan: { id: 'pln_free', name: 'Free' },
  features: null,
  limits: { direct_messages: { used: 820, resets_on: '2027-01-01' } },
};

describe('PlanCard', () => {
  beforeEach(() => {
    state.entitlements = FREE;
    state.access = { state: 'active', graceEndsAt: null };
    state.subscription = { isSuccess: true, data: null };
    state.plans = undefined;
    state.canManage = true;
  });

  it('shows the plan, the DMs sent this month and Upgrade on Free', async () => {
    const onOpenBilling = vi.fn();
    renderWithProviders(<PlanCard onOpenBilling={onOpenBilling} />);
    const card = await screen.findByTestId('identity-plan-card');
    expect(card).toHaveTextContent('Free plan');
    expect(card).toHaveTextContent('820 DMs sent this month. No plan has a cap.');
    await userEvent.setup().click(screen.getByTestId('identity-plan-action'));
    expect(screen.getByTestId('identity-plan-action')).toHaveTextContent('Upgrade');
    expect(onOpenBilling).toHaveBeenCalled();
  });

  it('says Upgrade on a free plan that has a subscription record', async () => {
    state.subscription = { isSuccess: true, data: { id: 'sub_1' } };
    state.plans = [{ id: 'pln_free', priceMonthly: 0, priceYearly: 0 }];
    renderWithProviders(<PlanCard onOpenBilling={vi.fn()} />);
    expect(await screen.findByTestId('identity-plan-action')).toHaveTextContent(
      'Upgrade',
    );
  });

  it('says Manage on a paid plan', async () => {
    state.subscription = { isSuccess: true, data: { id: 'sub_1' } };
    renderWithProviders(<PlanCard onOpenBilling={vi.fn()} />);
    expect(await screen.findByTestId('identity-plan-action')).toHaveTextContent('Manage');
  });

  it('says lapsed and asks for a card once read-only', async () => {
    state.access = { state: 'read_only', graceEndsAt: null };
    renderWithProviders(<PlanCard onOpenBilling={vi.fn()} />);
    const card = await screen.findByTestId('identity-plan-card');
    expect(card).toHaveTextContent('Free plan, lapsed');
    expect(card).toHaveTextContent('Records are read-only until you choose a plan.');
    expect(screen.getByTestId('identity-plan-action')).toHaveTextContent('Update card');
  });

  it('hides the button from a member who cannot change the plan', async () => {
    state.canManage = false;
    renderWithProviders(<PlanCard onOpenBilling={vi.fn()} />);
    expect(await screen.findByTestId('identity-plan-card')).toBeInTheDocument();
    expect(screen.queryByTestId('identity-plan-action')).toBeNull();
  });

  it('draws nothing until the plan is known', () => {
    state.entitlements = undefined;
    renderWithProviders(<PlanCard onOpenBilling={vi.fn()} />);
    expect(screen.queryByTestId('identity-plan-card')).toBeNull();
  });
});
