import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useChannelAccountStore } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import {
  useActiveChannelAccount,
  useBroadcastList,
  useBroadcastTotals,
} from './useBroadcasts.ts';

const { listChannelAccounts, listBroadcasts } = vi.hoisted(() => ({
  listChannelAccounts: vi.fn(),
  listBroadcasts: vi.fn(),
}));
vi.mock('../../broadcasts-api.ts', () => ({ listChannelAccounts, listBroadcasts }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useBroadcasts', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    useChannelAccountStore.setState({ accountIdByOrganization: {} });
    listChannelAccounts.mockReset();
    listBroadcasts.mockReset();
  });

  it('uses the device’s account with its handle', async () => {
    listChannelAccounts.mockResolvedValue([
      { id: 'cha_a', display_name: 'sunny' },
      { id: 'cha_b', display_name: 'moon' },
    ]);
    useChannelAccountStore.setState({ accountIdByOrganization: { org_1: 'cha_b' } });
    const { result } = renderHook(() => useActiveChannelAccount(), { wrapper });
    await waitFor(() => expect(result.current.accountId).toBe('cha_b'));
    expect(result.current.handle).toBe('@moon');
  });

  it('lists with the status and name query', async () => {
    listBroadcasts.mockResolvedValue({
      rows: [broadcastFixture()],
      next: null,
      hasMore: false,
      estimatedTotal: 1,
    });
    const { result } = renderHook(
      () => useBroadcastList('cha_1', { status: 'draft', q: 'spring' }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    expect(listBroadcasts).toHaveBeenCalledWith(
      'cha_1',
      { status: 'draft', q: 'spring' },
      undefined,
    );
  });

  it('sums the hero numbers', async () => {
    listBroadcasts.mockResolvedValue({
      rows: [
        broadcastFixture({ id: 'a', status: 'scheduled' }),
        broadcastFixture({
          id: 'b',
          status: 'done',
          numbers: { matched: 9, sent: 8, skipped: 1, failed: 0, replies: 2, taps: 1 },
        }),
      ],
      next: null,
      hasMore: false,
      estimatedTotal: 2,
    });
    const { result } = renderHook(() => useBroadcastTotals('cha_1'), { wrapper });
    await waitFor(() => expect(result.current).toEqual({ onTheWay: 1, reached: 8 }));
  });
});
