import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as ChannelAccountsModule from '@/shared/hooks/useChannelAccounts/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ConnectPage } from './ConnectPage.tsx';

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => vi.fn(),
  useSearch: () => ({}),
}));

const channelAccounts = vi.hoisted(() => ({
  state: { accounts: [] as { status: string }[], isLoading: false, isError: false },
}));
vi.mock('@/shared/hooks/useChannelAccounts/index.ts', async (importOriginal) => ({
  // The real `isUsableAccount`: the page counts the live accounts with the one rule.
  ...(await importOriginal<typeof ChannelAccountsModule>()),
  useChannelAccounts: () => ({
    accounts: channelAccounts.state.accounts,
    current: null,
    isLoading: channelAccounts.state.isLoading,
    isError: channelAccounts.state.isError,
    refetch: vi.fn(),
  }),
}));

describe('ConnectPage', () => {
  beforeEach(() => {
    channelAccounts.state = { accounts: [], isLoading: false, isError: false };
  });

  it('opens on the intro stage with its close button', async () => {
    renderWithProviders(<ConnectPage />);
    expect(await screen.findByTestId('connect-sheet')).toBeInTheDocument();
    expect(screen.getByTestId('connect-stage-intro')).toBeInTheDocument();
    expect(screen.getByTestId('connect-close')).toBeInTheDocument();
  });

  it('reads the first-account copy once the list holds no live account (bug #1)', async () => {
    channelAccounts.state = {
      accounts: [{ status: 'revoked' }],
      isLoading: false,
      isError: false,
    };
    renderWithProviders(<ConnectPage />);
    expect(
      await screen.findByText('Connect your first Instagram account'),
    ).toBeInTheDocument();
    expect(screen.getByText('No accounts connected yet')).toBeInTheDocument();
  });

  it('counts the live accounts with the add-another copy', async () => {
    channelAccounts.state = {
      accounts: [{ status: 'active' }, { status: 'revoked' }],
      isLoading: false,
      isError: false,
    };
    renderWithProviders(<ConnectPage />);
    expect(await screen.findByText('Add another Instagram account')).toBeInTheDocument();
    expect(screen.getByText(/1 account connected/)).toBeInTheDocument();
  });

  it('shows no count and no first-account copy while the list loads', async () => {
    channelAccounts.state = { accounts: [], isLoading: true, isError: false };
    renderWithProviders(<ConnectPage />);
    expect(await screen.findByText('Add another Instagram account')).toBeInTheDocument();
    expect(screen.queryByText(/connected/)).not.toBeInTheDocument();
  });

  it('shows no count and no first-account copy when the list failed to load', async () => {
    channelAccounts.state = { accounts: [], isLoading: false, isError: true };
    renderWithProviders(<ConnectPage />);
    expect(await screen.findByText('Add another Instagram account')).toBeInTheDocument();
    expect(
      screen.queryByText('Connect your first Instagram account'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/connected/)).not.toBeInTheDocument();
  });
});
