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
};
const current = vi.hoisted(() => ({ value: null as ChannelAccount | null }));

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => vi.fn(),
  useSearch: () => ({}),
  Outlet: () => null,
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
  });

  it('shows the fresh empty state for an account with no automations', async () => {
    current.value = account;
    renderWithProviders(<AutomationsPage />);
    expect(await screen.findByTestId('automations-empty')).toBeInTheDocument();
  });
});
