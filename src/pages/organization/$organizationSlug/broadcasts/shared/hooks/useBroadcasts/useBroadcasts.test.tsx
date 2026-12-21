import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import type { Broadcast } from '../../broadcasts-contracts.ts';
import {
  BROADCAST_POLL_MS,
  useBroadcastList,
  useBroadcastsLive,
  useBroadcastTotals,
  useStatusCounts,
} from './useBroadcasts.ts';

const { listBroadcasts } = vi.hoisted(() => ({ listBroadcasts: vi.fn() }));
vi.mock('../../broadcasts-api.ts', () => ({ listBroadcasts }));

/** A wrapper around one query client for the whole test. */
function makeWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

/**
 * The account's broadcasts, newest first; `listBroadcasts` answers each read from them by its
 * status filter, up to its limit.
 */
let broadcasts: Broadcast[] = [];

function answerByStatus() {
  listBroadcasts.mockImplementation(
    async (
      _accountId: string,
      query: Record<string, string>,
      _after: string | undefined,
      limit = 20,
    ) => {
      const statuses = query.status?.split(',');
      const matching = broadcasts.filter(
        (broadcast) => statuses === undefined || statuses.includes(broadcast.status),
      );
      return {
        rows: matching.slice(0, limit),
        next: null,
        hasMore: matching.length > limit,
        estimatedTotal: matching.length,
      };
    },
  );
}

/** The reads so far, by which one asked: the live check, the hero, the list or a count. */
function reads() {
  const calls = listBroadcasts.mock.calls as [
    string,
    Record<string, string>,
    string | undefined,
    number | undefined,
  ][];
  const count = (match: (query: Record<string, string>, limit?: number) => boolean) =>
    calls.filter(([, query, , limit]) => match(query, limit)).length;
  return {
    live: count(
      (query, limit) =>
        limit === 100 && query.status === 'scheduled,sending,waiting_for_chats',
    ),
    hero: count(
      (query, limit) => limit === 100 && Boolean(query.status?.includes('done')),
    ),
    list: count((_query, limit) => limit === undefined),
    counts: count((_query, limit) => limit === 1),
  };
}

/** The broadcasts page's reads, with the list filtered by `listQuery`. */
function renderPage(listQuery: Record<string, string>, isPaused = false) {
  return renderHook(
    ({ paused }) => {
      const live = useBroadcastsLive('cha_1', paused);
      useBroadcastList('cha_1', listQuery, live);
      useBroadcastTotals('cha_1', live);
      useStatusCounts('cha_1', live);
      return live;
    },
    { wrapper: makeWrapper(), initialProps: { paused: isPaused } },
  );
}

/** Let `ms` pass on the fake clock. */
async function wait(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe('useBroadcasts', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listBroadcasts.mockReset();
    broadcasts = [];
  });

  it('lists with the status and name query', async () => {
    listBroadcasts.mockResolvedValue({
      rows: [broadcastFixture()],
      next: null,
      hasMore: false,
      estimatedTotal: 1,
    });
    const { result } = renderHook(
      () => useBroadcastList('cha_1', { status: 'draft', q: 'spring' }, false),
      { wrapper: makeWrapper() },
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
    const { result } = renderHook(() => useBroadcastTotals('cha_1', false), {
      wrapper: makeWrapper(),
    });
    await waitFor(() => expect(result.current).toEqual({ onTheWay: 1, reached: 8 }));
  });
});

describe('polling while a broadcast is live', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listBroadcasts.mockReset();
    answerByStatus();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['Drafts', { status: 'draft' }],
    ['Sent', { status: 'done' }],
  ])(
    'reads a list filtered to %s, the hero and the counts again while another broadcast sends, and stops once it is done',
    async (_filter, listQuery) => {
      broadcasts = [
        broadcastFixture({ id: 'draft', status: 'draft' }),
        broadcastFixture({ id: 'old', status: 'done' }),
        broadcastFixture({ id: 'going', status: 'sending' }),
      ];
      const { result } = renderPage(listQuery);
      await waitFor(() => expect(result.current).toBe(true));
      await waitFor(() =>
        expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 }),
      );

      await wait(BROADCAST_POLL_MS);
      await waitFor(() =>
        expect(reads()).toEqual({ live: 2, hero: 2, list: 2, counts: 12 }),
      );

      // The send finishes: the live check sees it done, and every read stops.
      broadcasts = broadcasts.map((broadcast) =>
        broadcast.id === 'going' ? { ...broadcast, status: 'done' } : broadcast,
      );
      await wait(BROADCAST_POLL_MS);
      await waitFor(() => expect(result.current).toBe(false));
      const settled = reads();
      await wait(BROADCAST_POLL_MS * 3);
      expect(reads()).toEqual(settled);
    },
  );

  it('sees a broadcast scheduled long ago behind more than 100 sent since', async () => {
    broadcasts = [
      ...Array.from({ length: 120 }, (_, index) =>
        broadcastFixture({ id: `sent_${String(index)}`, status: 'done' }),
      ),
      broadcastFixture({
        id: 'due',
        status: 'scheduled',
        scheduled_at: new Date(Date.now() + 30_000).toISOString(),
      }),
    ];
    const { result } = renderPage({});
    await waitFor(() => expect(result.current).toBe(true));
  });

  it('starts reading again once a scheduled broadcast comes within the minute', async () => {
    broadcasts = [
      broadcastFixture({
        id: 'soon',
        status: 'scheduled',
        scheduled_at: new Date(Date.now() + 150_000).toISOString(),
      }),
    ];
    const { result } = renderPage({});
    await waitFor(() =>
      expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 }),
    );
    expect(result.current).toBe(false);

    // A minute on it is still 90 seconds away: nothing is read again.
    await wait(60_000);
    expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 });

    // Another minute and it is 30 seconds away: live, so the reads start.
    await wait(60_000);
    await waitFor(() => expect(result.current).toBe(true));
    await wait(BROADCAST_POLL_MS);
    await waitFor(() =>
      expect(reads()).toEqual({ live: 2, hero: 2, list: 2, counts: 12 }),
    );
  });

  it('does not read again while the account is paused, and reads again once resumed', async () => {
    broadcasts = [broadcastFixture({ id: 'going', status: 'sending' })];
    const { result, rerender } = renderPage({}, true);
    await waitFor(() =>
      expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 }),
    );
    await wait(BROADCAST_POLL_MS * 3);
    expect(result.current).toBe(false);
    expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 });

    rerender({ paused: false });
    expect(result.current).toBe(true);
    await wait(BROADCAST_POLL_MS);
    await waitFor(() =>
      expect(reads()).toEqual({ live: 2, hero: 2, list: 2, counts: 12 }),
    );
  });

  it('does not read again while no broadcast is live', async () => {
    broadcasts = [
      broadcastFixture({ id: 'a', status: 'draft' }),
      broadcastFixture({ id: 'b', status: 'done' }),
    ];
    renderPage({});
    await waitFor(() =>
      expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 }),
    );
    await wait(BROADCAST_POLL_MS * 3);
    expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 });
  });
});
