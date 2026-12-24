import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { contactFixture } from '../../audience.fixtures.ts';
import { audienceQueryKeys } from '../../audience-query-keys.ts';
import {
  useBulkDelete,
  useBulkTag,
  useContacts,
  useContactTags,
  useCreateProperty,
  useDeleteTag,
  useMergeTag,
  useUpdateTag,
} from './useAudience.ts';

const api = vi.hoisted(() => ({
  listContacts: vi.fn(),
  listContactTags: vi.fn(),
  createContactProperty: vi.fn(),
  bulkTag: vi.fn(),
  bulkDelete: vi.fn(),
  updateContactTag: vi.fn((): Promise<string[]> => Promise.resolve([])),
  mergeContactTags: vi.fn((): Promise<string[]> => Promise.resolve([])),
  deleteContactTag: vi.fn(),
}));
const { listContacts, createContactProperty } = api;
vi.mock('../../audience-api.ts', () => api);

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

/** A wrapper over a client the test seeds. */
function wrapperOf(client: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('useAudience', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    for (const fn of Object.values(api)) fn.mockReset();
  });

  it('starts the list at the URL’s page cursor', async () => {
    listContacts.mockResolvedValue({
      rows: [contactFixture()],
      next: null,
      hasMore: false,
      estimatedTotal: 1,
    });
    const { result } = renderHook(
      () => useContacts('cha_a', { has_email: 'true' }, 'c1'),
      {
        wrapper,
      },
    );
    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    expect(listContacts).toHaveBeenCalledWith('cha_a', { has_email: 'true' }, 'c1');
  });

  it('numbers a key the account already has and sends options for any language (#51)', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(audienceQueryKeys.properties('org_1', 'cha_a'), [
      { id: 'cpr_1', key: 'property', label: 'સ્તર', type: 'text', options: null },
    ]);
    createContactProperty.mockResolvedValue({
      id: 'cpr_2',
      key: 'property_2',
      label: 'શહેર',
      type: 'one_of',
      options: null,
    });
    const { result } = renderHook(() => useCreateProperty('cha_a'), {
      wrapper: wrapperOf(client),
    });
    await act(async () => {
      await result.current.mutateAsync({
        label: 'શહેર',
        type: 'one_of',
        options: 'Gold, ચાંદી, સોનું',
      });
    });
    expect(createContactProperty).toHaveBeenCalledWith({
      channelAccountId: 'cha_a',
      key: 'property_2',
      label: 'શહેર',
      type: 'one_of',
      options: [
        { value: 'gold', label: 'Gold' },
        { value: 'option_2', label: 'ચાંદી' },
        { value: 'option_3', label: 'સોનું' },
      ],
    });
  });
});

describe('useAudience › reads after a queued tag job (#55)', () => {
  const TAG = { id: 'ctg_1', tag: 'vip', color: 'mint', count: 3 } as never;
  const OTHER = { id: 'ctg_2', tag: 'gold', color: 'orange', count: 1 } as never;
  /** Every read — the answer's and each round's — reads the tags again. */
  const TAGS_KEY = JSON.stringify(audienceQueryKeys.tags('org_1', 'cha_a'));

  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    for (const fn of Object.values(api)) fn.mockReset();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    vi.setSystemTime(new Date('2026-12-21T10:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** The full reads (the answer's and the last round's) invalidate the lists too. */
  const LISTS_KEY = JSON.stringify(audienceQueryKeys.lists('org_1', 'cha_a'));

  /**
   * A client whose reads (its invalidations of the tags) the test counts, and of them
   * the full reads (of the lists too).
   */
  function watchedClient() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const countOf = (key: string) => () =>
      invalidate.mock.calls.filter(
        ([filters]) => JSON.stringify(filters?.queryKey) === key,
      ).length;
    return { client, reads: countOf(TAGS_KEY), fullReads: countOf(LISTS_KEY) };
  }

  /** Reads so far after `ms` more milliseconds. */
  async function readsAfter(ms: number, reads: () => number) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });
    return reads();
  }

  it('reads again at 1.5, 3, 6, 12 and 24 seconds after a bulk tag', async () => {
    api.bulkTag.mockResolvedValue(4);
    const { client, reads } = watchedClient();
    const { result } = renderHook(() => useBulkTag(), {
      wrapper: wrapperOf(client),
    });
    await act(async () => {
      await result.current.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        action: 'add_tag',
        tag: 'vip',
        selection: { contactIds: ['ct_1'] },
      });
    });
    expect(reads()).toBe(1);
    expect(await readsAfter(1499, reads)).toBe(1);
    expect(await readsAfter(1, reads)).toBe(2);
    expect(await readsAfter(1500, reads)).toBe(3);
    expect(await readsAfter(3000, reads)).toBe(4);
    expect(await readsAfter(6000, reads)).toBe(5);
    expect(await readsAfter(12_000, reads)).toBe(6);
    expect(await readsAfter(60_000, reads)).toBe(6);
  });

  it('reads again after a rename, a merge and a delete — one set of rounds for the three', async () => {
    const { client, reads } = watchedClient();
    const { result } = renderHook(
      () => ({
        update: useUpdateTag(),
        merge: useMergeTag(),
        remove: useDeleteTag(),
      }),
      { wrapper: wrapperOf(client) },
    );
    await act(async () => {
      await result.current.update.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        tag: TAG,
        name: 'very important',
      });
      await result.current.merge.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        from: TAG,
        into: OTHER,
      });
      await result.current.remove.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        tag: OTHER,
      });
    });
    expect(reads()).toBe(3);
    expect(await readsAfter(30_000, reads)).toBe(3 + 5);
  });

  it('reads the account the job was started on, after a switch while it is pending', async () => {
    const answer = Promise.withResolvers<string[]>();
    api.mergeContactTags.mockReturnValue(answer.promise);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const tagReadsOf = (accountId: string) =>
      invalidate.mock.calls.filter(
        ([filters]) =>
          JSON.stringify(filters?.queryKey) ===
          JSON.stringify(audienceQueryKeys.tags('org_1', accountId)),
      ).length;
    // The page passes the account on screen when the merge is asked for.
    const { result, rerender } = renderHook(
      ({ accountId }: { accountId: string }) => {
        const merge = useMergeTag();
        return () =>
          merge.mutateAsync({
            organizationId: 'org_1',
            accountId,
            from: TAG,
            into: OTHER,
          });
      },
      { wrapper: wrapperOf(client), initialProps: { accountId: 'cha_a' } },
    );
    let merged: Promise<unknown> = Promise.resolve();
    act(() => {
      merged = result.current();
    });
    rerender({ accountId: 'cha_b' });
    await act(async () => {
      answer.resolve([]);
      await merged;
      await vi.advanceTimersByTimeAsync(30_000);
    });
    // The answer's read and five rounds, all on the account the merge ran on.
    expect(tagReadsOf('cha_a')).toBe(6);
    expect(tagReadsOf('cha_b')).toBe(0);
  });

  it('reads the organization the job was started on, after a switch while it is pending', async () => {
    const answer = Promise.withResolvers<string[]>();
    api.mergeContactTags.mockReturnValue(answer.promise);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const tagReadsOf = (organizationId: string) =>
      invalidate.mock.calls.filter(
        ([filters]) =>
          JSON.stringify(filters?.queryKey) ===
          JSON.stringify(audienceQueryKeys.tags(organizationId, 'cha_a')),
      ).length;
    // The page passes the organization on screen when the merge is asked for.
    const { result, rerender } = renderHook(
      ({ organizationId }: { organizationId: string }) => {
        const merge = useMergeTag();
        return () =>
          merge.mutateAsync({
            organizationId,
            accountId: 'cha_a',
            from: TAG,
            into: OTHER,
          });
      },
      { wrapper: wrapperOf(client), initialProps: { organizationId: 'org_1' } },
    );
    let merged: Promise<unknown> = Promise.resolve();
    act(() => {
      merged = result.current();
    });
    act(() => {
      useOrganizationStore.setState({
        organizationId: 'org_2',
        organizationSlug: 'globex',
      });
    });
    rerender({ organizationId: 'org_2' });
    await act(async () => {
      answer.resolve([]);
      await merged;
      await vi.advanceTimersByTimeAsync(30_000);
    });
    // The answer's read and five rounds, all in the organization the merge ran in.
    expect(tagReadsOf('org_1')).toBe(6);
    expect(tagReadsOf('org_2')).toBe(0);
  });

  it('keeps the first job’s earlier rounds and runs the second’s from its own start', async () => {
    api.bulkTag.mockResolvedValue(4);
    const { client, reads, fullReads } = watchedClient();
    const { result } = renderHook(() => useBulkTag(), { wrapper: wrapperOf(client) });
    const tagOne = (tag: string) =>
      act(async () => {
        await result.current.mutateAsync({
          organizationId: 'org_1',
          accountId: 'cha_a',
          action: 'add_tag',
          tag,
          selection: { contactIds: ['ct_1'] },
        });
      });
    await tagOne('vip');
    expect(await readsAfter(1000, reads)).toBe(1);
    await tagOne('gold');
    expect(reads()).toBe(2);
    // 1.5 s: the first job's round, due before the second's first.
    expect(await readsAfter(500, reads)).toBe(3);
    // 2.5, 4, 7 and 13 s: the second job's rounds; the first's later ones are gone.
    expect(await readsAfter(1000, reads)).toBe(4);
    expect(await readsAfter(11_500, reads)).toBe(7);
    // One full read, at 25 s (the second job's), not one at 24 s as well.
    expect(await readsAfter(10_999, fullReads)).toBe(2);
    expect(await readsAfter(1, fullReads)).toBe(3);
    expect(await readsAfter(60_000, reads)).toBe(8);
  });

  it('reads a tag job joining a pending bulk delete at once, and in full after its grace', async () => {
    api.bulkDelete.mockResolvedValue({
      id: 'cbd_1',
      matched_count: 2,
      restore_until: '2026-12-21T10:00:10.000Z',
    });
    api.bulkTag.mockResolvedValue(1);
    const { client, reads, fullReads } = watchedClient();
    const { result } = renderHook(
      () => ({ remove: useBulkDelete(), tag: useBulkTag() }),
      { wrapper: wrapperOf(client) },
    );
    await act(async () => {
      await result.current.remove.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        selection: { contactIds: ['ct_1'] },
      });
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
      await result.current.tag.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        action: 'add_tag',
        tag: 'vip',
        selection: { contactIds: ['ct_2'] },
      });
    });
    expect(reads()).toBe(2);
    // The tag job's first round at 2.5 s, not after the delete's 10-second grace.
    expect(await readsAfter(1499, reads)).toBe(2);
    expect(await readsAfter(1, reads)).toBe(3);
    // Its other rounds at 4, 7 and 13 s; its own full read (25 s) waits for the delete's.
    expect(await readsAfter(10_500, reads)).toBe(6);
    expect(await readsAfter(20_999, fullReads)).toBe(2);
    // 34 s: the delete's full read, 24 s after its grace ended.
    expect(await readsAfter(1, fullReads)).toBe(3);
    expect(await readsAfter(60_000, reads)).toBe(7);
  });

  it('keeps a tag job’s rounds when a bulk delete joins them, and moves only the full read', async () => {
    api.bulkTag.mockResolvedValue(1);
    api.bulkDelete.mockResolvedValue({
      id: 'cbd_1',
      matched_count: 2,
      restore_until: '2026-12-21T10:00:11.000Z',
    });
    const { client, reads, fullReads } = watchedClient();
    const { result } = renderHook(
      () => ({ remove: useBulkDelete(), tag: useBulkTag() }),
      { wrapper: wrapperOf(client) },
    );
    await act(async () => {
      await result.current.tag.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        action: 'add_tag',
        tag: 'vip',
        selection: { contactIds: ['ct_2'] },
      });
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
      await result.current.remove.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        selection: { contactIds: ['ct_1'] },
      });
    });
    // 1.5, 3, 6 and 12 s: the tag job's rounds, all due before the delete's first (12.5 s).
    expect(await readsAfter(11_000, reads)).toBe(2 + 4);
    // 12.5, 14, 17 and 23 s: the delete's.
    expect(await readsAfter(11_000, reads)).toBe(2 + 8);
    // No full read at 24 s; the one at 35 s.
    expect(await readsAfter(11_999, fullReads)).toBe(2);
    expect(await readsAfter(1, fullReads)).toBe(3);
    expect(await readsAfter(60_000, reads)).toBe(2 + 9);
  });

  it('reads once for a colour-only change', async () => {
    const { client, reads } = watchedClient();
    const { result } = renderHook(() => useUpdateTag(), {
      wrapper: wrapperOf(client),
    });
    await act(async () => {
      await result.current.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        tag: TAG,
        color: 'orange',
      });
    });
    expect(await readsAfter(30_000, reads)).toBe(1);
  });

  it('starts a bulk delete’s reads when its undo window ends', async () => {
    api.bulkDelete.mockResolvedValue({
      id: 'cbd_1',
      matched_count: 2,
      restore_until: '2026-12-21T10:00:10.000Z',
    });
    const { client, reads } = watchedClient();
    const { result } = renderHook(() => useBulkDelete(), {
      wrapper: wrapperOf(client),
    });
    await act(async () => {
      await result.current.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        selection: { contactIds: ['ct_1', 'ct_2'] },
      });
    });
    expect(reads()).toBe(1);
    expect(await readsAfter(11_499, reads)).toBe(1);
    expect(await readsAfter(1, reads)).toBe(2);
    expect(await readsAfter(30_000, reads)).toBe(6);
  });

  it('times a bulk delete’s window by its length, not this device’s clock', async () => {
    // This device runs 5 minutes slow: `restore_until` looks 5 min 10 s away.
    vi.setSystemTime(new Date('2026-12-21T09:55:00.000Z'));
    api.bulkDelete.mockResolvedValue({
      id: 'cbd_1',
      matched_count: 2,
      restore_until: '2026-12-21T10:00:10.000Z',
    });
    const { client, reads } = watchedClient();
    const { result } = renderHook(() => useBulkDelete(), {
      wrapper: wrapperOf(client),
    });
    await act(async () => {
      await result.current.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        selection: { contactIds: ['ct_1'] },
      });
    });
    expect(await readsAfter(11_500, reads)).toBe(2);
    expect(await readsAfter(30_000, reads)).toBe(6);
  });

  it('reads the Segments menu’s counts again on the last round only', async () => {
    api.mergeContactTags.mockResolvedValue([]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const fetches = { page: 0, count: 0 };
    listContacts.mockImplementation(async () => {
      fetches.page += 1;
      return { rows: [contactFixture()], next: null, hasMore: false, estimatedTotal: 1 };
    });
    const { result } = renderHook(
      () => {
        // A loaded list page and one menu count, both on screen.
        useContacts('cha_a', {}, '');
        useQuery({
          queryKey: audienceQueryKeys.count('org_1', 'cha_a', {}),
          queryFn: () => ++fetches.count,
        });
        return useMergeTag();
      },
      { wrapper: wrapperOf(client) },
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(fetches).toEqual({ page: 1, count: 1 });
    await act(async () => {
      await result.current.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        from: TAG,
        into: OTHER,
      });
    });
    // The answer's own refresh reaches both.
    expect(fetches).toEqual({ page: 2, count: 2 });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(12_000);
    });
    // 1.5, 3, 6 and 12 s: the list page again, the count not.
    expect(fetches).toEqual({ page: 6, count: 2 });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(12_000);
    });
    // 24 s, the last round: the count once.
    expect(fetches).toEqual({ page: 7, count: 3 });
  });

  it('reads the first page and the tags on rounds 1 to 4, every loaded page on the last', async () => {
    api.bulkTag.mockResolvedValue(4);
    // Three pages loaded; the first stays as it was, so the pages after it still follow on.
    const pages = new Map<string | undefined, object>([
      [
        undefined,
        { rows: [contactFixture({ id: 'ct_1' })], next: 'cur_2', hasMore: true },
      ],
      ['cur_2', { rows: [contactFixture({ id: 'ct_2' })], next: 'cur_3', hasMore: true }],
      ['cur_3', { rows: [contactFixture({ id: 'ct_3' })], next: null, hasMore: false }],
    ]);
    listContacts.mockImplementation(
      async (_account: string, _query: object, after?: string) => ({
        estimatedTotal: 3,
        ...pages.get(after),
      }),
    );
    api.listContactTags.mockResolvedValue([]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const counts = vi.fn(async () => 3);
    const { result } = renderHook(
      () => {
        useQuery({
          queryKey: audienceQueryKeys.count('org_1', 'cha_a', {}),
          queryFn: counts,
        });
        useContactTags('cha_a');
        return { list: useContacts('cha_a', {}, ''), bulkTag: useBulkTag() };
      },
      { wrapper: wrapperOf(client) },
    );
    const settle = () =>
      act(async () => {
        await vi.advanceTimersByTimeAsync(0);
      });
    await settle();
    for (const loaded of [2, 3]) {
      act(() => result.current.list.fetchNextPage());
      await settle();
      expect(result.current.list.rows).toHaveLength(loaded);
    }
    await act(async () => {
      await result.current.bulkTag.mutateAsync({
        organizationId: 'org_1',
        accountId: 'cha_a',
        action: 'add_tag',
        tag: 'vip',
        selection: { contactIds: ['ct_1'] },
      });
    });
    await settle();
    listContacts.mockClear();
    api.listContactTags.mockClear();
    counts.mockClear();
    const requests = () => ({
      pages: listContacts.mock.calls.map(([, , after]) => after ?? 'first'),
      tags: api.listContactTags.mock.calls.length,
      counts: counts.mock.calls.length,
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(12_000);
    });
    // 1.5, 3, 6 and 12 s: the first page and the tags, 2 requests a round.
    expect(requests()).toEqual({
      pages: ['first', 'first', 'first', 'first'],
      tags: 4,
      counts: 0,
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(12_000);
    });
    // 24 s, the last round: every loaded page, the tags and the count.
    expect(requests()).toEqual({
      pages: ['first', 'first', 'first', 'first', 'first', 'cur_2', 'cur_3'],
      tags: 5,
      counts: 1,
    });
    expect(result.current.list.rows).toHaveLength(3);
  });
});
