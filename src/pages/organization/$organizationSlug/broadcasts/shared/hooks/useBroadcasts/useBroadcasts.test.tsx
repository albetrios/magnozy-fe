import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import type { Broadcast } from '../../broadcasts-contracts.ts';
import {
  BROADCAST_POLL_MS,
  isLive,
  useBroadcastList,
  useBroadcastTotals,
  useStatusCounts,
} from './useBroadcasts.ts';

const { listBroadcasts } = vi.hoisted(() => ({ listBroadcasts: vi.fn() }));
vi.mock('../../broadcasts-api.ts', () => ({ listBroadcasts }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useBroadcasts', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listBroadcasts.mockReset();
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

  it('reads the list, the hero and the counts again while a broadcast is live, and stops once none is', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      let rows: Broadcast[] = [broadcastFixture({ id: 'a', status: 'sending' })];
      listBroadcasts.mockImplementation(async () => ({
        rows,
        next: null,
        hasMore: false,
        estimatedTotal: rows.length,
      }));
      /** The reads so far, by what they ask for: the list, the hero (100) or a count (1). */
      const reads = () => {
        const limits = listBroadcasts.mock.calls.map(
          (call) => call[3] as number | undefined,
        );
        return {
          list: limits.filter((limit) => limit === undefined).length,
          hero: limits.filter((limit) => limit === 100).length,
          counts: limits.filter((limit) => limit === 1).length,
        };
      };
      renderHook(
        () => {
          useBroadcastList('cha_1', {});
          useBroadcastTotals('cha_1');
          useStatusCounts('cha_1');
        },
        { wrapper },
      );
      await waitFor(() => expect(reads()).toEqual({ list: 1, hero: 1, counts: 6 }));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(BROADCAST_POLL_MS);
      });
      await waitFor(() => expect(reads()).toEqual({ list: 2, hero: 2, counts: 12 }));

      // The send finishes: the next read sees it done, and the reads stop.
      rows = [broadcastFixture({ id: 'a', status: 'done' })];
      await act(async () => {
        await vi.advanceTimersByTimeAsync(BROADCAST_POLL_MS);
      });
      await waitFor(() => expect(reads().hero).toBe(3));
      const settled = reads();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(BROADCAST_POLL_MS * 3);
      });
      expect(reads()).toEqual(settled);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not read again while no broadcast is live', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      listBroadcasts.mockResolvedValue({
        rows: [
          broadcastFixture({ id: 'a', status: 'draft' }),
          broadcastFixture({ id: 'b', status: 'done' }),
        ],
        next: null,
        hasMore: false,
        estimatedTotal: 2,
      });
      renderHook(
        () => {
          useBroadcastList('cha_1', {});
          useBroadcastTotals('cha_1');
          useStatusCounts('cha_1');
        },
        { wrapper },
      );
      await waitFor(() => expect(listBroadcasts).toHaveBeenCalledTimes(8));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(BROADCAST_POLL_MS * 3);
      });
      expect(listBroadcasts).toHaveBeenCalledTimes(8);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('isLive', () => {
  const now = new Date('2026-12-21T12:00:00.000Z');
  const at = (offsetSeconds: number) =>
    new Date(now.getTime() + offsetSeconds * 1000).toISOString();

  it.each([
    ['draft', null, false],
    ['scheduled', at(59), true],
    ['scheduled', at(60), true],
    ['scheduled', at(61), false],
    ['scheduled', at(-30), true],
    ['scheduled', null, false],
    ['sending', null, true],
    ['waiting_for_chats', null, true],
    ['done', null, false],
    ['cancelled', at(-30), false],
  ] as const)('%s scheduled at %s → %s', (status, scheduledAt, live) => {
    expect(isLive({ status, scheduled_at: scheduledAt }, now)).toBe(live);
  });
});
