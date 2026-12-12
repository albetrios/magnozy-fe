import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  accounts: [] as { id: string }[],
  isLoading: false,
  isError: false,
  can: { 'channel-account:read': true, 'channel-account:manage': false } as Record<
    string,
    boolean
  >,
}));
vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({
    accounts: state.accounts,
    current: null,
    isLoading: state.isLoading,
    isError: state.isError,
    refetch: vi.fn(),
  }),
}));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({
  useCan: ({ permission }: { permission: string }) => state.can[permission] ?? false,
}));

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { SetupNotice } from './SetupNotice.tsx';

describe('SetupNotice', () => {
  beforeEach(() => {
    state.accounts = [];
    state.isLoading = false;
    state.isError = false;
    state.can = { 'channel-account:read': true, 'channel-account:manage': false };
  });

  it('tells a member the workspace is still being set up', async () => {
    renderWithProviders(<SetupNotice />);
    expect(await screen.findByTestId('setup-notice')).toHaveTextContent(
      'This workspace is still being set up',
    );
  });

  it('stays away from a member who can connect an account', () => {
    state.can['channel-account:manage'] = true;
    renderWithProviders(<SetupNotice />);
    expect(screen.queryByTestId('setup-notice')).toBeNull();
  });

  it('stays away once an account is connected, and while the accounts load', () => {
    state.accounts = [{ id: 'cha_1' }];
    const { unmount } = renderWithProviders(<SetupNotice />);
    expect(screen.queryByTestId('setup-notice')).toBeNull();
    unmount();
    state.accounts = [];
    state.isLoading = true;
    renderWithProviders(<SetupNotice />);
    expect(screen.queryByTestId('setup-notice')).toBeNull();
  });
});
