import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';
import { useGettingStartedStore } from '@/shared/store/useGettingStartedStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const account: ChannelAccount = {
  id: 'cha_1',
  handle: 'nora.studio',
  status: 'connected',
  connectionId: 'chc_1',
  pictureUrl: null,
  isPaused: false,
};
const current = vi.hoisted(() => ({
  value: null as ChannelAccount | null,
  listeners: new Set<() => void>(),
}));

// `Outlet` stays real: the test router renders the page through its own root
// `<Outlet/>`, and the page's child-route outlet is empty at the index route.
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => vi.fn(),
  useSearch: () => ({}),
}));

// The tour itself needs the shell's controls and a layout — a marker stands in for it.
vi.mock('@/shared/components/OnboardingLanding/CoachMarks.tsx', () => ({
  CoachMarks: () => <div data-testid="coach-mark" />,
}));

// magnozy-be's own flag: whether this person finished onboarding, on any device.
vi.mock('@/shared/tenancy/me-context.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  fetchMeContext: vi.fn(async () => ({
    user: { id: 'usr_a', onboardingCompleted: true },
  })),
}));

vi.mock('@/shared/hooks/useChannelAccounts/index.ts', async () => {
  const { useSyncExternalStore } = await import('react');
  return {
    useChannelAccounts: () => {
      const account = useSyncExternalStore(
        (changed) => {
          current.listeners.add(changed);
          return () => current.listeners.delete(changed);
        },
        () => current.value,
      );
      return {
        accounts: account ? [account] : [],
        current: account,
        isLoading: false,
        isError: false,
        refetch: vi.fn(),
      };
    },
  };
});

vi.mock('./shared/automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listAutomations: vi.fn(async () => []),
  listHealthProblems: vi.fn(async () => [
    {
      id: 'hlpr_1',
      kind: 'delivery_failing',
      automation: { id: 'aut_1', name: 'Guide' },
      channelConnectionId: null,
      reasons: [],
    },
  ]),
  getAccountFollowers: vi.fn(async () => null),
  listAutomationSuggestions: vi.fn(async () => []),
  getOnboardingChecklist: vi.fn(async () => ({
    accountConnected: true,
    firstAutomationLive: false,
    firstInboxReply: false,
    firstBroadcastSent: false,
  })),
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
  });

  it('shows the fresh empty state for an account with no automations', async () => {
    current.value = account;
    renderWithProviders(<AutomationsPage />);
    expect(await screen.findByTestId('automations-empty')).toBeInTheDocument();
  });

  it('keeps what was hidden to its own account across a switch (#33)', async () => {
    const other: ChannelAccount = { ...account, id: 'cha_2', handle: 'nora.shop' };
    current.value = account;
    renderWithProviders(<AutomationsPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'Hide getting started' }));
    fireEvent.click(await screen.findByTestId('automations-banner-problems-hide'));
    expect(
      screen.queryByTestId('automations-getting-started-live'),
    ).not.toBeInTheDocument();

    const switchTo = (next: ChannelAccount) =>
      act(() => {
        current.value = next;
        for (const changed of [...current.listeners]) changed();
      });
    switchTo(other);
    expect(await screen.findByTestId('automations-getting-started-live')).toBeVisible();
    expect(await screen.findByTestId('automations-banner-problems')).toBeVisible();

    // As after a reload on the second account: only the device's memory is left.
    act(() => useGettingStartedStore.setState({ hiddenByAccount: {} }));
    switchTo(account);
    expect(await screen.findByTestId('automations-banner-problems')).toBeVisible();
    await waitFor(() =>
      expect(
        screen.queryByTestId('automations-getting-started-live'),
      ).not.toBeInTheDocument(),
    );
  });

  it('starts the tour at once from a card the You menu brought back (#31)', async () => {
    current.value = account;
    useGettingStartedStore.getState().setHidden(account.id, true);
    renderWithProviders(<AutomationsPage />);
    expect(await screen.findByTestId('automations-empty')).toBeInTheDocument();
    // As "Show Getting started" does.
    act(() => useGettingStartedStore.getState().setHidden(account.id, false));
    fireEvent.click(await screen.findByTestId('automations-getting-started-tour'));
    expect(await screen.findByTestId('coach-mark', {}, { timeout: 3000 })).toBeVisible();
  });
});
