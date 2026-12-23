import {
  focusManager,
  type InfiniteData,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as CountsApi from '@/shared/api/conversation-counts-api.ts';
import type { ListPage } from '@/shared/api/fetch-list-page.ts';
import { useConversationCounts } from '@/shared/hooks/useConversationCounts/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import type { InboxFilter } from '../../../inbox.search.ts';
import { conversationFixture, messageFixture } from '../../inbox.fixtures.ts';
import type { Conversation, Message } from '../../inbox-contracts.ts';
import { inboxQueryKeys } from '../../inbox-query-keys.ts';
import { useConversations, useInboxChangesPolling, useMessages } from './useInbox.ts';

const {
  getConversationCounts,
  listConversationChanges,
  listConversations,
  listMessages,
} = vi.hoisted(() => ({
  getConversationCounts: vi.fn(),
  listConversationChanges: vi.fn(),
  listConversations: vi.fn(),
  listMessages: vi.fn(),
}));
vi.mock('../../inbox-api.ts', () => ({
  listConversationChanges,
  listConversations,
  listMessages,
}));
vi.mock('@/shared/api/conversation-counts-api.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof CountsApi>()),
  getConversationCounts,
}));
vi.mock('@/shared/hooks/useMyMembership/index.ts', () => ({
  useMyMembershipId: () => 'mem_me',
}));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
  notifyError: vi.fn(),
}));

const SECOND = 1000;
const MINUTE = 60 * SECOND;
/** magnozy-be's `INSTAGRAM_CONVERSATION_CHANGES_SETTLE_SECONDS` and its oldest cursor. */
const SETTLE_MS = 30 * SECOND;
const OLDEST_CURSOR_MS = 24 * 60 * MINUTE;
const PAGE_SIZE = 2;

/** One chat as magnozy-be stores it: the row, its workspace and when it last changed. */
interface StoredChat {
  row: Conversation;
  organizationId: string;
  updatedAt: number;
}

/** magnozy-be's list, counts and changes routes over one table, on the server's own clock. */
function fakeServer() {
  const chats = new Map<string, StoredChat>();
  /** How far the server's clock is from the browser's (ms). */
  let clockLead = 0;
  const now = () => Date.now() + clockLead;
  const here = () =>
    [...chats.values()].filter(
      (chat) => chat.organizationId === useOrganizationStore.getState().organizationId,
    );
  const matches = (row: Conversation, filter: InboxFilter) => {
    if (filter === 'unread') return row.unread_count > 0;
    if (filter === 'unassigned') return row.taken_by === null;
    if (filter === 'mine') return row.taken_by_member_id === 'mem_me';
    return true;
  };

  listConversations.mockImplementation(
    async (filter: InboxFilter, _q: string, after: string | undefined) => {
      const rows = here()
        .map((chat) => chat.row)
        .filter((row) => matches(row, filter))
        .filter((row) => after === undefined || row.last_message.at < after)
        .sort((left, right) => right.last_message.at.localeCompare(left.last_message.at));
      const page = rows.slice(0, PAGE_SIZE);
      const hasMore = rows.length > PAGE_SIZE;
      return {
        rows: page,
        next: hasMore ? (page.at(-1)?.last_message.at ?? null) : null,
        hasMore,
      };
    },
  );
  getConversationCounts.mockImplementation(async () => {
    const rows = here().map((chat) => chat.row);
    return {
      unread: rows.filter((row) => matches(row, 'unread')).length,
      mine: rows.filter((row) => matches(row, 'mine')).length,
      unassigned: rows.filter((row) => matches(row, 'unassigned')).length,
      waiting_on_us: 0,
    };
  });
  listConversationChanges.mockImplementation(async (since: string) => {
    const given = Date.parse(since);
    const horizon = now() - SETTLE_MS;
    if (given < now() - OLDEST_CURSOR_MS || given > now()) {
      return {
        changedIds: [],
        nextSince: new Date(horizon).toISOString(),
        isFullReloadNeeded: true,
      };
    }
    const changed = here()
      .filter((chat) => chat.updatedAt > given)
      .sort((left, right) => left.updatedAt - right.updatedAt);
    const last = changed.at(-1)?.updatedAt ?? horizon;
    const next = given >= horizon ? given : Math.min(last, horizon);
    return {
      changedIds: changed.map((chat) => chat.row.id),
      nextSince: new Date(next).toISOString(),
      isFullReloadNeeded: false,
    };
  });

  return {
    setClockLead: (lead: number) => {
      clockLead = lead;
    },
    /** She writes: a new chat, or one more unread message in hers. */
    receive: (id: string, organizationId = 'org_1') => {
      const stamp = new Date(now()).toISOString();
      const row =
        chats.get(id)?.row ??
        conversationFixture({
          id,
          unread_count: 0,
          taken_by: null,
          taken_by_member_id: null,
        });
      chats.set(id, {
        organizationId,
        updatedAt: now(),
        row: {
          ...row,
          unread_count: row.unread_count + 1,
          last_message: { ...row.last_message, at: stamp },
        },
      });
    },
    /** A teammate reads and takes it. */
    takeByTeammate: (id: string) => {
      const chat = chats.get(id);
      if (!chat) throw new Error(`no chat ${id}`);
      chats.set(id, {
        ...chat,
        updatedAt: now(),
        row: {
          ...chat.row,
          unread_count: 0,
          taken_by: 'team_member',
          taken_by_member_id: 'mem_x',
        },
      });
    },
  };
}

/** The app: the shell's badge always on screen, the Inbox opened, filtered and left. */
function app() {
  const client = new QueryClient({
    // The app's own defaults: a list read on the last visit is still fresh for five minutes.
    defaultOptions: {
      queries: { retry: false, staleTime: 5 * MINUTE, refetchOnWindowFocus: false },
    },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const shell = renderHook(() => useConversationCounts(), { wrapper });
  const settle = () => act(() => vi.advanceTimersByTimeAsync(SECOND));
  return {
    client,
    settle,
    counts: () => shell.result.current.data,
    openInbox: async (first: InboxFilter = 'all') => {
      const inbox = renderHook(
        ({ filter }: { filter: InboxFilter }) => {
          useInboxChangesPolling();
          return {
            all: useConversations('all', ''),
            shown: useConversations(filter, ''),
          };
        },
        { wrapper, initialProps: { filter: first } },
      );
      const atOnce = inbox.result.current.shown.rows.map((row) => row.id);
      await settle();
      return {
        atOnce,
        ids: () => inbox.result.current.shown.rows.map((row) => row.id),
        rows: () => inbox.result.current.shown.rows,
        all: () => inbox.result.current.all,
        show: async (filter: InboxFilter) => {
          inbox.rerender({ filter });
          await settle();
        },
        leave: () => inbox.unmount(),
      };
    },
    openChat: (id: string) => renderHook(() => useMessages(id), { wrapper }),
  };
}

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe('useInbox — opening the Inbox again (#62)', () => {
  let server: ReturnType<typeof fakeServer>;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-23T10:00:00.000Z'));
    vi.resetAllMocks();
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    server = fakeServer();
    server.receive('igc_old');
  });
  afterEach(() => {
    focusManager.setFocused(undefined);
    vi.useRealTimers();
  });

  /** The badge and the chips count exactly the chats the Inbox's tabs show. */
  async function expectCountsMatchTabs(
    app_: ReturnType<typeof app>,
    inbox: Awaited<ReturnType<ReturnType<typeof app>['openInbox']>>,
  ) {
    await inbox.show('unread');
    expect(app_.counts()?.unread).toBe(inbox.ids().length);
    await inbox.show('unassigned');
    expect(app_.counts()?.unassigned).toBe(inbox.ids().length);
  }

  it('lists a chat that arrived while I was on another page, and keeps the old rows until it is in', async () => {
    const magnozy = app();
    const first = await magnozy.openInbox();
    await wait(20 * SECOND);
    first.leave();
    await wait(MINUTE);
    server.receive('igc_new');
    await wait(MINUTE);

    const again = await magnozy.openInbox();
    expect(again.atOnce).toEqual(['igc_old']);
    expect(again.ids()).toEqual(['igc_new', 'igc_old']);
    expect(magnozy.counts()).toMatchObject({ unread: 2, unassigned: 2 });
    await expectCountsMatchTabs(magnozy, again);
  });

  it('lists and counts a DM from the last seconds before the Inbox opens, the first time and again', async () => {
    const magnozy = app();
    await wait(MINUTE);
    server.receive('igc_first');
    await wait(5 * SECOND);
    const first = await magnozy.openInbox();
    expect(first.ids()).toEqual(['igc_first', 'igc_old']);
    expect(magnozy.counts()?.unread).toBe(2);
    first.leave();

    await wait(MINUTE);
    server.receive('igc_first');
    server.receive('igc_old');
    await wait(5 * SECOND);
    const again = await magnozy.openInbox();
    expect(again.rows().map((row) => row.unread_count)).toEqual([2, 2]);
    await expectCountsMatchTabs(magnozy, again);
  });

  it('shows every DM that lands while I am in the Inbox on the next poll, two to one chat too', async () => {
    const magnozy = app();
    const inbox = await magnozy.openInbox();
    server.receive('igc_new');
    await wait(15 * SECOND);
    expect(inbox.ids()).toEqual(['igc_new', 'igc_old']);
    expect(magnozy.counts()?.unread).toBe(2);
    server.receive('igc_new');
    await wait(15 * SECOND);
    expect(inbox.rows()[0]?.unread_count).toBe(2);
    await expectCountsMatchTabs(magnozy, inbox);
  });

  it('refreshes a tab I had open before, when I switch to it after coming back', async () => {
    const magnozy = app();
    const first = await magnozy.openInbox('unassigned');
    await first.show('unread');
    first.leave();
    await wait(MINUTE);
    server.receive('igc_new');
    server.takeByTeammate('igc_old');

    const again = await magnozy.openInbox();
    await again.show('unassigned');
    expect(again.ids()).toEqual(['igc_new']);
    await again.show('unread');
    expect(again.ids()).toEqual(['igc_new']);
    expect(magnozy.counts()).toMatchObject({ unread: 1, unassigned: 1 });
  });

  it.each([
    ['ahead', -10 * SECOND],
    ['an hour ahead', -60 * MINUTE],
    ['behind', 40 * SECOND],
  ])('never trusts the browser clock: %s', async (_name, clockLead) => {
    server.setClockLead(clockLead);
    const magnozy = app();
    const first = await magnozy.openInbox();
    await wait(20 * SECOND);
    first.leave();
    await wait(MINUTE);
    server.receive('igc_away');
    const again = await magnozy.openInbox();
    expect(again.ids()).toContain('igc_away');
    server.receive('igc_inside');
    await wait(15 * SECOND);
    expect(again.ids()).toContain('igc_inside');
    for (const [since] of listConversationChanges.mock.calls as [string][]) {
      const isServerTime = Date.parse(since) <= Date.now() + clockLead - SETTLE_MS;
      expect(isServerTime).toBe(true);
    }
  });

  it('keeps my place on the loaded pages, with no row twice', async () => {
    server.receive('igc_a');
    await wait(SECOND);
    server.receive('igc_b');
    await wait(SECOND);
    server.receive('igc_c');
    const magnozy = app();
    const first = await magnozy.openInbox();
    act(() => first.all().fetchNextPage());
    await magnozy.settle();
    expect(first.ids()).toHaveLength(4);
    first.leave();
    await wait(MINUTE);
    server.receive('igc_a');

    const again = await magnozy.openInbox();
    expect(again.ids().slice(0, 3)).toEqual(['igc_a', 'igc_c', 'igc_b']);
    expect(new Set(again.ids()).size).toBe(4);
  });

  it('refreshes the workspace I switch back to without leaving the Inbox', async () => {
    server.receive('igc_other', 'org_2');
    const magnozy = app();
    const inbox = await magnozy.openInbox();
    const switchTo = async (organizationId: string) => {
      act(() => useOrganizationStore.setState({ organizationId }));
      await magnozy.settle();
    };
    await switchTo('org_2');
    expect(inbox.ids()).toEqual(['igc_other']);
    await wait(MINUTE);
    server.receive('igc_new');
    await switchTo('org_1');
    expect(inbox.ids()).toEqual(['igc_new', 'igc_old']);
    expect(magnozy.counts()?.unread).toBe(2);
  });

  it('tries a failed refresh again on the next poll, the old rows still on screen', async () => {
    const magnozy = app();
    const first = await magnozy.openInbox();
    await wait(20 * SECOND);
    first.leave();
    await wait(2 * MINUTE);
    server.receive('igc_new');
    await wait(MINUTE);
    listConversations.mockRejectedValueOnce(new Error('offline'));
    const again = await magnozy.openInbox();
    expect(again.ids()).toEqual(['igc_old']);
    await wait(15 * SECOND);
    expect(again.ids()).toEqual(['igc_new', 'igc_old']);
  });

  it('asks what changed as soon as the hidden tab is looked at again', async () => {
    const magnozy = app();
    const inbox = await magnozy.openInbox();
    act(() => focusManager.setFocused(false));
    await wait(MINUTE);
    server.receive('igc_new');
    act(() => focusManager.setFocused(true));
    await magnozy.settle();
    expect(inbox.ids()).toEqual(['igc_new', 'igc_old']);
    expect(magnozy.counts()?.unread).toBe(2);
  });

  it('reads an open chat again too: its messages from the last visit are as old as the list', async () => {
    const magnozy = app();
    const key = inboxQueryKeys.messages('org_1', 'igc_old');
    const page = (ids: string[]): ListPage<Message> => ({
      rows: ids.map((id) => messageFixture({ id })),
      next: null,
      hasMore: false,
    });
    magnozy.client.setQueryData<InfiniteData<ListPage<Message>>>(key, {
      pages: [page(['igcm_first'])],
      pageParams: [undefined],
    });
    listMessages.mockResolvedValue(page(['igcm_second', 'igcm_first']));
    await magnozy.openInbox();
    const chat = magnozy.openChat('igc_old');
    await magnozy.settle();
    expect(chat.result.current.rows.map((row) => row.id)).toEqual([
      'igcm_second',
      'igcm_first',
    ]);
  });

  it('polls once per beat after many quick visits, and leaves a quiet Inbox alone', async () => {
    const magnozy = app();
    for (let visit = 0; visit < 5; visit += 1) {
      const quick = await magnozy.openInbox();
      quick.leave();
    }
    const inbox = await magnozy.openInbox();
    await wait(MINUTE);
    listConversations.mockClear();
    listConversationChanges.mockClear();
    getConversationCounts.mockClear();
    await wait(MINUTE);
    expect(listConversationChanges).toHaveBeenCalledTimes(4);
    expect(listConversations).not.toHaveBeenCalled();
    expect(getConversationCounts).not.toHaveBeenCalled();
    expect(inbox.ids()).toEqual(['igc_old']);
  });
});
