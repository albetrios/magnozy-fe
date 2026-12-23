import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';
import { useChannelAccountStore } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  isUsableAccount,
  pickCurrentAccount,
  useChannelAccount,
  useChannelAccounts,
} from './useChannelAccounts.ts';

const { listChannelAccounts } = vi.hoisted(() => ({ listChannelAccounts: vi.fn() }));
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));

const account = (
  id: string,
  status: ChannelAccount['status'] = 'connected',
): ChannelAccount => ({
  id,
  handle: id,
  status,
  connectionId: 'chc_x',
  pictureUrl: null,
  isPaused: false,
});

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('isUsableAccount', () => {
  it('counts every listed account but a revoked one', () => {
    expect(isUsableAccount(account('a'))).toBe(true);
    expect(isUsableAccount(account('a', 'error'))).toBe(true);
    expect(isUsableAccount(account('a', 'revoked'))).toBe(false);
  });
});

describe('pickCurrentAccount', () => {
  it('keeps the device pick when it is still connected', () => {
    expect(pickCurrentAccount([account('a'), account('b')], 'b')?.id).toBe('b');
  });

  it('falls back to the first usable account', () => {
    expect(pickCurrentAccount([account('a', 'revoked'), account('b')], 'gone')?.id).toBe(
      'b',
    );
  });

  it('answers null when there is no account', () => {
    expect(pickCurrentAccount([], null)).toBeNull();
  });
});

describe('useChannelAccounts', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    useChannelAccountStore.setState({ accountIdByOrganization: {} });
    listChannelAccounts.mockReset();
  });

  it('answers the first account until the device picks one', async () => {
    listChannelAccounts.mockResolvedValue([account('cha_a'), account('cha_b')]);
    const first = renderHook(() => useChannelAccounts(), { wrapper });
    await waitFor(() => expect(first.result.current.current?.id).toBe('cha_a'));
    expect(first.result.current.accounts).toHaveLength(2);
    expect(first.result.current.isLoading).toBe(false);

    useChannelAccountStore.getState().selectAccount('org_1', 'cha_b');
    await waitFor(() => expect(first.result.current.current?.id).toBe('cha_b'));
  });

  it('does not read without a workspace and is not loading', () => {
    useOrganizationStore.setState({ organizationId: null });
    const { result } = renderHook(() => useChannelAccounts(), { wrapper });
    expect(listChannelAccounts).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.current).toBeNull();
  });

  it('reports a failed read', async () => {
    listChannelAccounts.mockRejectedValue(new Error('boom'));
    const { result } = renderHook(() => useChannelAccounts(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe('useChannelAccount', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    useChannelAccountStore.setState({ accountIdByOrganization: {} });
    listChannelAccounts.mockReset();
  });

  it('answers the account with that id, whichever one the device picked', async () => {
    listChannelAccounts.mockResolvedValue([account('cha_a'), account('cha_b')]);
    const { result } = renderHook(() => useChannelAccount('cha_b'), { wrapper });
    await waitFor(() => expect(result.current?.id).toBe('cha_b'));
  });

  it('answers null for an id the list does not hold, or none', async () => {
    listChannelAccounts.mockResolvedValue([account('cha_a')]);
    const { result } = renderHook(
      () => ({
        listed: useChannelAccounts().accounts.length,
        gone: useChannelAccount('cha_gone'),
        none: useChannelAccount(null),
      }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.listed).toBe(1));
    expect(result.current.gone).toBeNull();
    expect(result.current.none).toBeNull();
  });
});
