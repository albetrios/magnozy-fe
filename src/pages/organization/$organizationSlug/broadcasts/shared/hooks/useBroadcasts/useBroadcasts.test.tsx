import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import type { Broadcast } from '../../broadcasts-contracts.ts';
import { broadcastsQueryKeys } from '../../broadcasts-query-keys.ts';
import {
  BROADCAST_POLL_MS,
  useBroadcastList,
  useBroadcastsLive,
  useBroadcastTotals,
  useCancelBroadcast,
  useStatusCounts,
} from './useBroadcasts.ts';

const { listBroadcasts, cancelBroadcast } = vi.hoisted(() => ({
  listBroadcasts: vi.fn(),
  cancelBroadcast: vi.fn(),
}));
vi.mock('../../broadcasts-api.ts', () => ({ listBroadcasts, cancelBroadcast }));

/** A query client that does not retry, for one test. */
function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

/** A wrapper around one query client for the whole test. */
function makeWrapper(client: QueryClient = makeClient()) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

/**
 * The `cha_1` account's broadcasts, newest first; `listBroadcasts` answers each read from them
 * by its status filter, up to its limit. Any other account has none.
 */
let broadcasts: Broadcast[] = [];

function answerByStatus() {
  listBroadcasts.mockImplementation(
    async (
      accountId: string,
      query: Record<string, string>,
      _after: string | undefined,
      limit = 20,
    ) => {
      const statuses = query.status?.split(',');
      const matching = (accountId === 'cha_1' ? broadcasts : []).filter(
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

/**
 * The broadcasts page's reads, with the list filtered by `listQuery`, and what it shows: whether
 * it is live, the cards, the hero and the status counts. `client` is its query client.
 */
function renderPage(listQuery: Record<string, string>, isPaused = false) {
  const client = makeClient();
  const view = renderHook(
    ({ paused, accountId }) => {
      const { live, sendingStop } = useBroadcastsLive(accountId, paused);
      const list = useBroadcastList(accountId, listQuery, live);
      const totals = useBroadcastTotals(accountId, live);
      const counts = useStatusCounts(accountId, live);
      return { live, sendingStop, cards: list.rows, totals, counts };
    },
    {
      wrapper: makeWrapper(client),
      initialProps: { paused: isPaused, accountId: 'cha_1' },
    },
  );
  return { ...view, client };
}

/** Read the live check alone, as its poll does when it lands before the page's others. */
async function readLiveCheckFirst(client: QueryClient) {
  await act(async () => {
    await client.refetchQueries({
      predicate: (query) => query.queryKey.at(-1) === 'live',
    });
  });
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

  it('reads the broadcasts again when a cancel fails, so the list shows the truth', async () => {
    cancelBroadcast.mockRejectedValue(new Error('down'));
    const client = makeClient();
    const key = broadcastsQueryKeys.one('org_1', 'bc_1');
    client.setQueryData(key, broadcastFixture());
    const { result } = renderHook(() => useCancelBroadcast(), {
      wrapper: makeWrapper(client),
    });
    await act(async () => {
      await result.current.mutateAsync(broadcastFixture()).catch(() => undefined);
    });
    expect(client.getQueryState(key)?.isInvalidated).toBe(true);
  });

  it('sums the hero numbers, the people a cancelled broadcast reached too (#18)', async () => {
    answerByStatus();
    const reached = (id: string, status: Broadcast['status'], sent: number) =>
      broadcastFixture({ id, status, numbers: { ...broadcastFixture().numbers, sent } });
    broadcasts = [
      reached('a', 'scheduled', 0),
      reached('b', 'done', 6),
      reached('c', 'waiting_for_chats', 2),
    ];
    const client = makeClient();
    const { result } = renderHook(() => useBroadcastTotals('cha_1', false), {
      wrapper: makeWrapper(client),
    });
    await waitFor(() => expect(result.current).toEqual({ onTheWay: 2, reached: 8 }));
    broadcasts = [
      reached('a', 'scheduled', 0),
      reached('b', 'done', 6),
      reached('c', 'cancelled', 2),
    ];
    const seen: number[] = [];
    client.getQueryCache().subscribe(() => seen.push(result.current.reached));
    await act(async () => {
      await client.invalidateQueries();
    });
    await waitFor(() => expect(result.current).toEqual({ onTheWay: 1, reached: 8 }));
    expect(new Set(seen)).toEqual(new Set([8]));
  });

  it('keeps every sent broadcast in the total behind a hundred cancelled ones (#18)', async () => {
    answerByStatus();
    broadcasts = [
      ...Array.from({ length: 100 }, (_, index) =>
        broadcastFixture({ id: `x${index}`, status: 'cancelled' }),
      ),
      broadcastFixture({
        id: 'b',
        status: 'done',
        numbers: { ...broadcastFixture().numbers, sent: 6 },
      }),
    ];
    const { result } = renderHook(() => useBroadcastTotals('cha_1', false), {
      wrapper: makeWrapper(),
    });
    await waitFor(() => expect(result.current.reached).toBe(6));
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
    'reads a list filtered to %s, and the hero again while another broadcast sends, and stops once it is done',
    async (_filter, listQuery) => {
      broadcasts = [
        broadcastFixture({ id: 'draft', status: 'draft' }),
        broadcastFixture({ id: 'old', status: 'done' }),
        broadcastFixture({ id: 'going', status: 'sending' }),
      ];
      const { result } = renderPage(listQuery);
      await waitFor(() => expect(result.current.live).toBe(true));
      await waitFor(() =>
        expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 }),
      );

      await wait(BROADCAST_POLL_MS);
      await waitFor(() =>
        expect(reads()).toEqual({ live: 2, hero: 2, list: 2, counts: 6 }),
      );

      // The send finishes: the live check sees it done, and every read stops.
      broadcasts = broadcasts.map((broadcast) =>
        broadcast.id === 'going' ? { ...broadcast, status: 'done' } : broadcast,
      );
      await wait(BROADCAST_POLL_MS);
      await waitFor(() => expect(result.current.live).toBe(false));
      const settled = reads();
      await wait(BROADCAST_POLL_MS * 3);
      expect(reads()).toEqual(settled);
    },
  );

  it("shows Instagram's stop from the live check, and drops it once the sending goes on (bug 26)", async () => {
    const stop = { reason: 'too_fast', stop_until: '2026-12-23T15:30:00.000Z' };
    broadcasts = [
      broadcastFixture({ id: 'later', status: 'scheduled' }),
      broadcastFixture({ id: 'going', status: 'sending', sending_stop: stop }),
    ];
    const { result } = renderPage({});
    await waitFor(() => expect(result.current.sendingStop).toEqual(stop));
    broadcasts = [broadcastFixture({ id: 'going', status: 'sending' })];
    await wait(BROADCAST_POLL_MS);
    await waitFor(() => expect(result.current.sendingStop).toBeNull());
    expect(result.current.live).toBe(true);
  });

  it('stays far below the request limit while a broadcast sends', async () => {
    broadcasts = [
      broadcastFixture({ id: 'gone', status: 'cancelled' }),
      broadcastFixture({ id: 'going', status: 'sending' }),
    ];
    const { result } = renderPage({});
    await waitFor(() => expect(result.current.live).toBe(true));
    await wait(1000);
    listBroadcasts.mockClear();
    await wait(60_000);
    // The live check, the list and the hero every poll; the counts and the cancelled ones less often.
    expect(reads()).toMatchObject({ live: 12, list: 12, hero: 12 });
    expect(listBroadcasts.mock.calls.length).toBeLessThanOrEqual(65);
  });

  it('moves a broadcast that starts from one status count to the other within a poll', async () => {
    const due = broadcastFixture({
      id: 'due',
      status: 'scheduled',
      scheduled_at: new Date(Date.now() + 4000).toISOString(),
    });
    broadcasts = [due];
    const { result } = renderPage({});
    await waitFor(() =>
      expect(result.current.counts).toMatchObject({ scheduled: 1, sending: 0 }),
    );
    broadcasts = [{ ...due, status: 'sending' }];
    await wait(BROADCAST_POLL_MS);
    await waitFor(() =>
      expect(result.current.counts).toMatchObject({ scheduled: 0, sending: 1 }),
    );
  });

  it('keeps the people reached when somebody else cancels a broadcast between two reads (#18)', async () => {
    const reached = (id: string, status: Broadcast['status'], sent: number) =>
      broadcastFixture({ id, status, numbers: { ...broadcastFixture().numbers, sent } });
    broadcasts = [reached('going', 'sending', 4), reached('other', 'sending', 2)];
    const { result, client } = renderPage({});
    await waitFor(() => expect(result.current.totals.reached).toBe(6));
    broadcasts = [reached('going', 'sending', 4), reached('other', 'cancelled', 2)];
    // The hero's own poll lands before the live check sees the cancel.
    await act(async () => {
      await client.refetchQueries({
        predicate: (query) => query.queryKey.at(-1) === 'totals',
      });
    });
    await waitFor(() => expect(result.current.totals.onTheWay).toBe(1));
    expect(result.current.totals.reached).toBe(6);

    // A message that was on its way at the cancel lands after every read has seen the cancel.
    await wait(BROADCAST_POLL_MS);
    broadcasts = [reached('going', 'sending', 4), reached('other', 'cancelled', 3)];
    await wait(BROADCAST_POLL_MS * 3);
    await waitFor(() => expect(result.current.totals.reached).toBe(7));
  });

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
    await waitFor(() => expect(result.current.live).toBe(true));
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
    expect(result.current.live).toBe(false);

    // A minute on it is still 90 seconds away: nothing is read again.
    await wait(60_000);
    expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 });

    // Another minute and it is 30 seconds away: live, so the reads start.
    await wait(60_000);
    await waitFor(() => expect(result.current.live).toBe(true));
    await wait(BROADCAST_POLL_MS);
    await waitFor(() =>
      expect(reads()).toEqual({ live: 2, hero: 2, list: 2, counts: 6 }),
    );
  });

  it('does not read again while the account is paused, and reads again once resumed', async () => {
    broadcasts = [broadcastFixture({ id: 'going', status: 'sending' })];
    const { result, rerender } = renderPage({}, true);
    await waitFor(() =>
      expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 }),
    );
    await wait(BROADCAST_POLL_MS * 3);
    expect(result.current.live).toBe(false);
    expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 });

    rerender({ paused: false, accountId: 'cha_1' });
    expect(result.current.live).toBe(true);
    await wait(BROADCAST_POLL_MS);
    await waitFor(() =>
      expect(reads()).toEqual({ live: 2, hero: 2, list: 2, counts: 6 }),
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

  it('reads the hero, the counts and the list once more when a live broadcast finishes, though their polls stopped first (#70)', async () => {
    broadcasts = [
      broadcastFixture({ id: 'old', status: 'done' }),
      broadcastFixture({ id: 'going', status: 'sending' }),
    ];
    const { result, client } = renderPage({});
    await waitFor(() => expect(result.current.live).toBe(true));
    await waitFor(() =>
      expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 }),
    );
    expect(result.current.totals.onTheWay).toBe(1);

    // The send finishes and the live check's poll lands first: it sees it done, so the page is
    // no longer live and the hero's, the list's and the counts' polls stop before their turn.
    broadcasts = broadcasts.map((broadcast) =>
      broadcast.id === 'going' ? { ...broadcast, status: 'done' } : broadcast,
    );
    await readLiveCheckFirst(client);
    await waitFor(() => expect(result.current.live).toBe(false));

    // Every read runs once more (the live check too), so the top line, the counts and the card
    // all say it was sent.
    await waitFor(() =>
      expect(reads()).toEqual({ live: 3, hero: 2, list: 2, counts: 12 }),
    );
    await waitFor(() => expect(result.current.totals.onTheWay).toBe(0));
    expect(result.current.counts).toMatchObject({ sending: 0, sent: 2 });
    expect(result.current.cards.find((card) => card.id === 'going')?.status).toBe('done');

    // Nothing is live any more: nothing reads again.
    await wait(BROADCAST_POLL_MS * 3);
    expect(reads()).toEqual({ live: 3, hero: 2, list: 2, counts: 12 });
  });

  it('does not read again when a switch to another account leaves the live broadcast behind', async () => {
    broadcasts = [broadcastFixture({ id: 'going', status: 'sending' })];
    const { result, rerender } = renderPage({});
    await waitFor(() => expect(result.current.live).toBe(true));
    await waitFor(() =>
      expect(reads()).toEqual({ live: 1, hero: 1, list: 1, counts: 6 }),
    );

    // The other account has nothing on its way: its first reads, and nothing more.
    rerender({ paused: false, accountId: 'cha_2' });
    await waitFor(() => expect(result.current.live).toBe(false));
    await waitFor(() =>
      expect(reads()).toEqual({ live: 2, hero: 2, list: 2, counts: 12 }),
    );
    await wait(BROADCAST_POLL_MS * 3);
    expect(reads()).toEqual({ live: 2, hero: 2, list: 2, counts: 12 });
  });
});
