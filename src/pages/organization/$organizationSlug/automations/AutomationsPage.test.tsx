import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const account: ChannelAccount = {
  id: 'cha_1',
  handle: 'nora.studio',
  status: 'connected',
  connectionId: 'chc_1',
  pictureUrl: null,
  isPaused: false,
};
const current = vi.hoisted(() => ({ value: null as ChannelAccount | null }));

// `Outlet` stays real: the test router renders the page through its own root
// `<Outlet/>`, and the page's child-route outlet is empty at the index route.
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => vi.fn(),
  useSearch: () => ({}),
}));

// The onboarding landing (L18) rides its own lazy chunk — a marker stands in for it.
vi.mock('@/shared/components/OnboardingLanding/index.ts', () => ({
  OnboardingLandingLazy: () => <div data-testid="onboarding-landing-stub" />,
}));

vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({
    accounts: current.value ? [current.value] : [],
    current: current.value,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('./shared/automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listAutomations: vi.fn(async () => []),
  listHealthProblems: vi.fn(async () => []),
}));

const { AutomationsPage } = await import('./AutomationsPage.tsx');

describe('AutomationsPage', () => {
  beforeEach(() => {
    current.value = null;
  });

  it('shows the set-up state without an account', async () => {
    renderWithProviders(<AutomationsPage />);
    expect(await screen.findByTestId('automations-page')).toBeInTheDocument();
    expect(screen.queryByTestId('automations-list')).not.toBeInTheDocument();
    expect(screen.getByTestId('onboarding-landing-stub')).toBeInTheDocument();
  });

  it('shows the fresh empty state for an account with no automations', async () => {
    current.value = account;
    renderWithProviders(<AutomationsPage />);
    expect(await screen.findByTestId('automations-empty')).toBeInTheDocument();
  });
});
