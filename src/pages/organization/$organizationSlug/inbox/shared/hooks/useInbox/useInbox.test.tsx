import {
  type InfiniteData,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as CountsApi from '@/shared/api/conversation-counts-api.ts';
import type { ListPage } from '@/shared/api/fetch-list-page.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { useConversationCounts } from '@/shared/hooks/useConversationCounts/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { conversationFixture, messageFixture } from '../../inbox.fixtures.ts';
import type { Message } from '../../inbox-contracts.ts';
import { inboxQueryKeys } from '../../inbox-query-keys.ts';
import {
  conversationHandle,
  useConversations,
  useInboxChangesPolling,
  useMessages,
  useRetryReply,
  useSendReply,
  useTakeConversation,
} from './useInbox.ts';

const {
  assignConversation,
  getConversationCounts,
  listConversationChanges,
  listConversations,
  retryReply,
  sendAttachment,
  sendReply,
  takeConversation,
  useMyMembershipId,
} = vi.hoisted(() => ({
  retryReply: vi.fn(),
  useMyMembershipId: vi.fn<() => string | null | undefined>(() => 'mem_me'),
  assignConversation: vi.fn(),
  getConversationCounts: vi.fn(),
  listConversationChanges: vi.fn(),
  listConversations: vi.fn(),
  sendAttachment: vi.fn(),
  sendReply: vi.fn(),
  takeConversation: vi.fn(),
}));
vi.mock('../../inbox-api.ts', () => ({
  assignConversation,
  listConversationChanges,
  listConversations,
  retryReply,
  sendAttachment,
  sendReply,
  takeConversation,
}));
vi.mock('@/shared/api/conversation-counts-api.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof CountsApi>()),
  getConversationCounts,
}));
vi.mock('@/shared/hooks/useMyMembership/index.ts', () => ({ useMyMembershipId }));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
  notifyError: vi.fn(),
}));

/** A reply the test answers when it chooses. */
function deferredMessage() {
  const resolvers = Promise.withResolvers<Message>();
  return resolvers;
}

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useInbox', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listConversations.mockReset();
    getConversationCounts.mockReset();
  });

  it('names a conversation by username, else full name', () => {
    expect(conversationHandle(conversationFixture())).toBe('@sunny');
    expect(
      conversationHandle(
        conversationFixture({
          contact: {
            id: 'ct_1',
            username: null,
            full_name: 'Sun',
            profile_picture_url: null,
          },
        }),
      ),
    ).toBe('Sun');
  });

  it('lists a filter through the API', async () => {
    listConversations.mockResolvedValue({
      rows: [conversationFixture()],
      next: null,
      hasMore: false,
    });
    const { result } = renderHook(() => useConversations('mine', ''), { wrapper });
    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    expect(listConversations).toHaveBeenCalledWith('mine', '', undefined);
  });

  it('leaves the counts to the changes poll while the inbox is open: one poll, not two (#62)', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      listConversationChanges.mockResolvedValue({
        nextSince: '2026-12-21T10:00:00.000Z',
        changedIds: [],
        isFullReloadNeeded: false,
      });
      getConversationCounts.mockResolvedValue({
        unread: 0,
        mine: 0,
        unassigned: 0,
        waiting_on_us: 0,
      });
      renderHook(
        () => {
          useInboxChangesPolling();
          return useConversationCounts();
        },
        { wrapper },
      );
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(1));
      await act(() => vi.advanceTimersByTimeAsync(45_000));
      // A quiet inbox: the changes are asked every 15 s, the counts not again.
      expect(listConversationChanges.mock.calls.length).toBeGreaterThanOrEqual(3);
      expect(getConversationCounts).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  describe('useConversations — the counts follow the list (#62, D8)', () => {
    const countsOf = (unread: number) => ({
      unread,
      mine: 0,
      unassigned: unread,
      waiting_on_us: 0,
    });
    const pageOf = (rows: ReturnType<typeof conversationFixture>[]) => ({
      rows,
      next: null,
      hasMore: false,
    });

    /** The inbox's lists and its counts, with counts the shell's badge read a moment ago. */
    function setup(lists: () => unknown[]) {
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      // Fresh for the poll's 15 s, so nothing else reads them again during the test.
      client.setQueryData(inboxQueryKeys.counts('org_1'), countsOf(0));
      const rendered = renderHook(
        () => ({ lists: lists(), counts: useConversationCounts() }),
        {
          wrapper: ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
          ),
        },
      );
      const refetchLists = () =>
        act(() => client.refetchQueries({ queryKey: inboxQueryKeys.lists('org_1') }));
      return { ...rendered, refetchLists };
    }

    it('reads the counts again when the list first shows: a DM from before the inbox opened is counted', async () => {
      listConversations.mockResolvedValue(
        pageOf([conversationFixture({ unread_count: 1 })]),
      );
      getConversationCounts.mockResolvedValue(countsOf(1));
      const { result } = setup(() => [useConversations('all', '')]);
      await waitFor(() => expect(result.current.counts.data?.unread).toBe(1));
      expect(getConversationCounts).toHaveBeenCalledTimes(1);
    });

    it('reads them again when the list brings a new or changed conversation, never for the same rows', async () => {
      const first = conversationFixture({ id: 'igc_1' });
      listConversations.mockResolvedValue(pageOf([first]));
      getConversationCounts.mockResolvedValue(countsOf(0));
      const { rerender, refetchLists } = setup(() => [useConversations('all', '')]);
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(1));

      // A re-render, or a read that brings the same rows: the counts are not asked again.
      rerender();
      await refetchLists();
      expect(getConversationCounts).toHaveBeenCalledTimes(1);

      // A new DM lands on top.
      const arrived = conversationFixture({ id: 'igc_2', unread_count: 1 });
      listConversations.mockResolvedValue(pageOf([arrived, first]));
      await refetchLists();
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(2));

      // A teammate takes it: the same conversations, one changed.
      listConversations.mockResolvedValue(
        pageOf([
          { ...arrived, taken_by: 'team_member', taken_by_member_id: 'mem_x' },
          first,
        ]),
      );
      await refetchLists();
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(3));
    });

    it('asks once when several lists show together: the reads already out are not restarted', async () => {
      listConversations.mockResolvedValue(pageOf([conversationFixture()]));
      const answer = Promise.withResolvers<ReturnType<typeof countsOf>>();
      getConversationCounts.mockReturnValue(answer.promise);
      const { result } = setup(() => [
        useConversations('all', ''),
        useConversations('all', ''),
        useConversations('unread', ''),
      ]);
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalled());
      await act(async () => {
        answer.resolve(countsOf(1));
        await answer.promise;
      });
      await waitFor(() => expect(result.current.counts.data?.unread).toBe(1));
      expect(getConversationCounts).toHaveBeenCalledTimes(1);
    });
  });

  describe('useTakeConversation — Take over assigns, Take takes (#60)', () => {
    beforeEach(() => {
      useMyMembershipId.mockReturnValue('mem_me');
      assignConversation.mockReset().mockResolvedValue(conversationFixture());
      takeConversation.mockReset().mockResolvedValue(conversationFixture());
    });

    async function takeOn(conversation: ReturnType<typeof conversationFixture>) {
      const { result } = renderHook(() => useTakeConversation(), { wrapper });
      await act(() => result.current.mutateAsync(conversation));
    }

    it('assigns a chat a teammate holds to me, never with take', async () => {
      await takeOn(
        conversationFixture({ taken_by: 'team_member', taken_by_member_id: 'mem_x' }),
      );
      expect(assignConversation).toHaveBeenCalledWith('igc_1', 'mem_me');
      expect(takeConversation).not.toHaveBeenCalled();
    });

    it('takes a chat nobody holds', async () => {
      await takeOn(conversationFixture());
      expect(takeConversation).toHaveBeenCalledWith('igc_1');
      expect(assignConversation).not.toHaveBeenCalled();
    });

    it('takes a chat the Instagram app holds', async () => {
      await takeOn(conversationFixture({ taken_by: 'instagram_app' }));
      expect(takeConversation).toHaveBeenCalledWith('igc_1');
      expect(assignConversation).not.toHaveBeenCalled();
    });

    it('sends nothing while my membership id still loads — no guessed take', async () => {
      useMyMembershipId.mockReturnValue(undefined);
      const { result } = renderHook(() => useTakeConversation(), { wrapper });
      await act(async () => {
        await expect(
          result.current.mutateAsync(
            conversationFixture({ taken_by: 'team_member', taken_by_member_id: 'mem_x' }),
          ),
        ).rejects.toThrow();
      });
      expect(takeConversation).not.toHaveBeenCalled();
      expect(assignConversation).not.toHaveBeenCalled();
    });
  });

  describe('useSendReply with a file — "Sent" only for a file that went (#63)', () => {
    const conversation = conversationFixture();
    const photo = new File(['bytes'], 'photo.jpg', { type: 'image/jpeg' });

    async function send(answer: Message) {
      sendAttachment.mockReset().mockResolvedValue(answer);
      vi.mocked(notify.success).mockClear();
      const client = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
      });
      const invalidate = vi.spyOn(client, 'invalidateQueries');
      const { result } = renderHook(() => useSendReply(conversation), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        ),
      });
      await act(() =>
        result.current.mutateAsync({ file: photo, pendingId: 'pending_photo' }),
      );
      const invalidated = invalidate.mock.calls.map(([filters]) => filters?.queryKey);
      return { invalidated };
    }

    it('confirms a file Instagram took', async () => {
      await send(messageFixture({ kind: 'image', send_status: 'sent' }));
      expect(notify.success).toHaveBeenCalledWith(expect.stringContaining('@sunny'));
    });

    it('shows no "Sent" for a file Instagram refused (saved failed)', async () => {
      await send(messageFixture({ kind: 'image', send_status: 'failed' }));
      expect(notify.success).not.toHaveBeenCalled();
    });

    it('reads the chat again for the picture: the answer carries no link to it (fix-inbox-truth-and-handover #3)', async () => {
      const { invalidated } = await send(
        messageFixture({
          kind: 'image',
          send_status: 'sent',
          attachments: [{ type: 'image', url: null }],
        }),
      );
      expect(invalidated).toContainEqual(
        inboxQueryKeys.messages('org_1', conversation.id),
      );
    });

    it('moves the lists and the counts either way', async () => {
      const { invalidated } = await send(
        messageFixture({ kind: 'image', send_status: 'failed' }),
      );
      expect(invalidated).toEqual(
        expect.arrayContaining([
          inboxQueryKeys.lists('org_1'),
          inboxQueryKeys.counts('org_1'),
        ]),
      );
    });
  });

  describe('useSendReply — bubbles at once, sends in turn (Round 3 bug 12)', () => {
    type Pages = InfiniteData<ListPage<Message>, string | undefined>;
    const conversation = conversationFixture();
    const key = inboxQueryKeys.messages('org_1', conversation.id);
    const older = messageFixture({
      id: 'igcm_older',
      text: 'Earlier',
      sent_at: '2026-12-01T10:00:00.000Z',
    });
    const page = (rows: Message[]): Pages => ({
      pages: [{ rows, next: null, hasMore: false }],
      pageParams: [undefined],
    });
    const savedAs = (id: string, seconds: number, over: Partial<Message> = {}) =>
      messageFixture({
        id,
        sender_type: 'team_member',
        send_status: 'sent',
        sent_at: `2026-12-01T10:00:0${seconds}.000Z`,
        ...over,
      });

    function setup() {
      const client = new QueryClient({
        defaultOptions: {
          queries: { retry: false, staleTime: Infinity },
          mutations: { retry: false },
        },
      });
      client.setQueryData<Pages>(key, page([older]));
      const { result } = renderHook(
        () => ({
          list: useMessages(conversation.id),
          reply: useSendReply(conversation),
          ...useRetryReply({ conversationId: conversation.id, handle: '@sunny' }),
        }),
        {
          wrapper: ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
          ),
        },
      );
      const ids = () => result.current.list.rows.map((row) => row.id);
      const send = (text: string, pendingId: string) =>
        act(() => {
          result.current.reply.mutate({ text, pendingId });
        });
      return { client, result, ids, send };
    }

    beforeEach(() => {
      sendReply.mockReset();
      sendAttachment.mockReset();
      retryReply.mockReset();
      useMyMembershipId.mockReturnValue('mem_me');
    });

    it('shows a sending bubble, then the saved reply in its place', async () => {
      const answer = deferredMessage();
      sendReply.mockReturnValue(answer.promise);
      const { result, ids, send } = setup();
      send('On my way', 'pending_a');
      await waitFor(() => expect(ids()).toEqual(['pending_a', 'igcm_older']));
      expect(result.current.list.rows[0]).toMatchObject({
        text: 'On my way',
        send_status: 'sending',
      });
      await act(async () => answer.resolve(savedAs('igcm_saved', 1)));
      await waitFor(() => expect(ids()).toEqual(['igcm_saved', 'igcm_older']));
    });

    it('sends the second only after the first is answered, both bubbles in order', async () => {
      const first = deferredMessage();
      const second = deferredMessage();
      sendReply.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
      const { ids, send } = setup();
      send('One', 'pending_one');
      send('Two', 'pending_two');
      await waitFor(() =>
        expect(ids()).toEqual(['pending_two', 'pending_one', 'igcm_older']),
      );
      expect(sendReply).toHaveBeenCalledTimes(1);
      expect(sendReply).toHaveBeenLastCalledWith(
        conversation.id,
        'One',
        expect.any(String),
      );

      await act(async () => first.resolve(savedAs('igcm_one', 1)));
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(2));
      expect(ids()).toEqual(['pending_two', 'igcm_one', 'igcm_older']);

      await act(async () => second.resolve(savedAs('igcm_two', 2)));
      await waitFor(() => expect(ids()).toEqual(['igcm_two', 'igcm_one', 'igcm_older']));
    });

    it('keeps a file, a text and a retry in the order they were pressed', async () => {
      const file = deferredMessage();
      const text = deferredMessage();
      sendAttachment.mockReturnValue(file.promise);
      sendReply.mockReturnValue(text.promise);
      retryReply.mockResolvedValue(savedAs('igcm_retried', 3));
      const { result, send } = setup();
      act(() => {
        result.current.reply.mutate({
          file: new File(['bytes'], 'photo.jpg', { type: 'image/jpeg' }),
          pendingId: 'pending_photo',
        });
      });
      send('This one', 'pending_text');
      act(() =>
        result.current.retry.mutate({ messageId: 'igcm_failed', confirmResend: false }),
      );
      // Waiting in line already shows as on its way.
      await waitFor(() => expect(result.current.retryingIds).toEqual(['igcm_failed']));
      await waitFor(() => expect(sendAttachment).toHaveBeenCalledTimes(1));
      expect(result.current.list.rows[1]).toMatchObject({
        id: 'pending_photo',
        attachments: [{ type: 'image', url: null }],
      });
      expect(sendReply).not.toHaveBeenCalled();
      await act(async () => file.resolve(savedAs('igcm_photo', 1)));
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(1));
      expect(retryReply).not.toHaveBeenCalled();
      await act(async () => text.resolve(savedAs('igcm_text', 2)));
      await waitFor(() => expect(retryReply).toHaveBeenCalledTimes(1));
    });

    it('takes a refused bubble away and still sends the next one', async () => {
      const refused = deferredMessage();
      sendReply
        .mockReturnValueOnce(refused.promise)
        .mockResolvedValueOnce(savedAs('igcm_two', 2));
      const { ids, send } = setup();
      send('One', 'pending_one');
      send('Two', 'pending_two');
      await waitFor(() => expect(ids()).toHaveLength(3));
      await act(async () => refused.reject(new Error('refused')));
      await waitFor(() => expect(ids()).toEqual(['igcm_two', 'igcm_older']));
    });

    it("keeps the bubbles through a poll, and leaves out the server's sending copy", async () => {
      const answer = deferredMessage();
      sendReply.mockReturnValue(answer.promise);
      const { client, ids, send } = setup();
      send('Hi', 'pending_a');
      await waitFor(() => expect(ids()).toEqual(['pending_a', 'igcm_older']));
      const copy = savedAs('igcm_saved', 1, { text: 'Hi', send_status: 'sending' });
      act(() => {
        client.setQueryData<Pages>(key, page([copy, older]));
      });
      await waitFor(() => expect(ids()).toEqual(['pending_a', 'igcm_older']));
      await act(async () => answer.resolve({ ...copy, send_status: 'sent' }));
      await waitFor(() => expect(ids()).toEqual(['igcm_saved', 'igcm_older']));
    });

    it('shows a reply once when a poll reads it sent before its own answer', async () => {
      const answer = deferredMessage();
      sendReply.mockReturnValue(answer.promise);
      const { client, ids, send } = setup();
      const mine = { member_id: 'mem_me', name: 'Me' };
      const before = savedAs('igcm_before', 1, { text: 'Hi', sent_by: mine });
      send('Hi', 'pending_a');
      const saved = savedAs('igcm_saved', 2, {
        text: 'Hi',
        sent_by: mine,
        sent_at: new Date(Date.now() + 1000).toISOString(),
      });
      act(() => {
        client.setQueryData<Pages>(key, page([saved, before, older]));
      });
      // An equal reply sent before stays.
      await waitFor(() =>
        expect(ids()).toEqual(['pending_a', 'igcm_before', 'igcm_older']),
      );
      await act(async () => answer.resolve(saved));
      await waitFor(() =>
        expect(ids()).toEqual(['igcm_saved', 'igcm_before', 'igcm_older']),
      );
    });

    it("never hides a teammate's reply or file that is on its way", async () => {
      const answer = deferredMessage();
      sendAttachment.mockReturnValue(answer.promise);
      const { client, result, ids } = setup();
      act(() => {
        result.current.reply.mutate({
          file: new File(['bytes'], 'photo.jpg', { type: 'image/jpeg' }),
          pendingId: 'pending_photo',
        });
      });
      const theirs = savedAs('igcm_theirs', 3, {
        kind: 'image',
        text: null,
        send_status: 'sending',
        sent_by: { member_id: 'mem_teammate', name: 'Tina' },
      });
      act(() => {
        client.setQueryData<Pages>(key, page([theirs, older]));
      });
      await waitFor(() =>
        expect(ids()).toEqual(['pending_photo', 'igcm_theirs', 'igcm_older']),
      );
      await act(async () => answer.resolve(savedAs('igcm_photo', 4)));
    });

    it('keeps a sent file in the chat while the next one waits, once the chat is read again (fix-inbox-truth-and-handover #3)', async () => {
      const second = deferredMessage();
      const mine = { member_id: 'mem_me', name: 'Me' };
      const saved = savedAs('igcm_first', 1, {
        kind: 'image',
        text: null,
        sent_by: mine,
        attachments: [{ type: 'image', url: null }],
        // Instagram took it after Send was pressed on the second one.
        sent_at: new Date(Date.now() + 60_000).toISOString(),
      });
      sendAttachment.mockResolvedValueOnce(saved).mockReturnValueOnce(second.promise);
      const { client, result, ids } = setup();
      const attach = (pendingId: string) =>
        act(() => {
          result.current.reply.mutate({
            file: new File(['bytes'], 'photo.jpg', { type: 'image/jpeg' }),
            pendingId,
          });
        });
      attach('pending_first');
      attach('pending_second');
      await waitFor(() => expect(sendAttachment).toHaveBeenCalledTimes(2));

      // The chat as the server answers it: the link is there, the bubble's own id is not.
      const reread = {
        ...saved,
        attachments: [{ type: 'image', url: 'https://files/a' }],
      };
      act(() => {
        client.setQueryData<Pages>(key, page([reread as Message, older]));
      });

      // The page read again is on screen before its rows are checked.
      await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
      expect(ids()).toEqual(['pending_second', 'igcm_first', 'igcm_older']);
      await act(async () => second.resolve(savedAs('igcm_second', 2)));
    });

    it('does not read the chat again for a text', async () => {
      sendReply.mockResolvedValue(savedAs('igcm_saved', 1));
      const { client, ids, send } = setup();
      const invalidate = vi.spyOn(client, 'invalidateQueries');
      send('Hi', 'pending_a');
      await waitFor(() => expect(ids()).toEqual(['igcm_saved', 'igcm_older']));
      await waitFor(() => expect(invalidate).toHaveBeenCalled());
      expect(
        invalidate.mock.calls.map(([filters]) => filters?.queryKey),
      ).not.toContainEqual(key);
    });

    it('places the answer at its own time, under a message that came after it', async () => {
      const answer = deferredMessage();
      sendReply.mockReturnValue(answer.promise);
      const { client, ids, send } = setup();
      send('Hi', 'pending_a');
      await waitFor(() => expect(ids()).toHaveLength(2));
      const hers = messageFixture({
        id: 'igcm_hers',
        sent_at: '2026-12-01T10:00:05.000Z',
      });
      act(() => {
        client.setQueryData<Pages>(key, page([hers, older]));
      });
      await act(async () => answer.resolve(savedAs('igcm_saved', 1)));
      await waitFor(() =>
        expect(ids()).toEqual(['igcm_hers', 'igcm_saved', 'igcm_older']),
      );
    });
  });

  describe('useRetryReply — a maybe-sent reply is resent only on purpose (#2)', () => {
    function setup() {
      const client = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
      });
      const invalidate = vi.spyOn(client, 'invalidateQueries');
      const invalidated = () =>
        invalidate.mock.calls.map(([filters]) => filters?.queryKey);
      const { result } = renderHook(
        () => useRetryReply({ conversationId: 'igc_1', handle: '@sunny' }).retry,
        {
          wrapper: ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
          ),
        },
      );
      return { result, invalidated };
    }

    it('passes the confirm through, each choice under its own key', async () => {
      retryReply
        .mockReset()
        .mockRejectedValueOnce(new HttpError('down', 503, '/retry', 'POST'))
        .mockResolvedValue(messageFixture({ send_status: 'sent' }));
      const { result } = setup();
      // The plain retry fails, so its key is still held when "Send again" goes.
      await act(() =>
        expect(
          result.current.mutateAsync({ messageId: 'igcm_1', confirmResend: false }),
        ).rejects.toBeInstanceOf(HttpError),
      );
      await act(() =>
        result.current.mutateAsync({ messageId: 'igcm_1', confirmResend: true }),
      );
      const [plain, confirmed] = retryReply.mock.calls;
      expect(plain).toEqual([
        'igc_1',
        'igcm_1',
        { confirmResend: false, idempotencyKey: expect.any(String) },
      ]);
      expect(confirmed).toEqual([
        'igc_1',
        'igcm_1',
        { confirmResend: true, idempotencyKey: expect.any(String) },
      ]);
      const keyOf = (call: unknown[] | undefined) =>
        (call?.[2] as { idempotencyKey: string } | undefined)?.idempotencyKey;
      expect(keyOf(plain)).not.toBe(keyOf(confirmed));
    });

    it('reads the log again after a refusal, not after a dropped connection', async () => {
      retryReply
        .mockReset()
        .mockRejectedValueOnce(
          new HttpError('gone', 409, '/retry', 'POST', {
            error: { reason: 'instagram_message_not_retryable' },
          }),
        )
        .mockRejectedValueOnce(new HttpError('offline', 0, '/retry', 'POST'));
      const { result, invalidated } = setup();
      await act(() =>
        expect(
          result.current.mutateAsync({ messageId: 'igcm_1', confirmResend: true }),
        ).rejects.toBeInstanceOf(HttpError),
      );
      expect(invalidated()).toEqual([inboxQueryKeys.messages('org_1', 'igc_1')]);
      await act(() =>
        expect(
          result.current.mutateAsync({ messageId: 'igcm_2', confirmResend: true }),
        ).rejects.toBeInstanceOf(HttpError),
      );
      expect(invalidated()).toEqual([inboxQueryKeys.messages('org_1', 'igc_1')]);
    });

    it('leaves a refusal to its caller: no toast of its own', async () => {
      retryReply.mockReset().mockRejectedValue(
        new HttpError('maybe', 409, '/retry', 'POST', {
          error: { reason: 'instagram_message_maybe_delivered' },
        }),
      );
      vi.mocked(notify.error).mockClear();
      const { result } = setup();
      await act(() =>
        expect(
          result.current.mutateAsync({ messageId: 'igcm_1', confirmResend: false }),
        ).rejects.toBeInstanceOf(HttpError),
      );
      expect(notify.error).not.toHaveBeenCalled();
    });

    it('says "Still not sent" and why when Instagram refuses the retry again (#7)', async () => {
      retryReply.mockReset().mockResolvedValue(
        messageFixture({
          sender_type: 'team_member',
          send_status: 'failed',
          failure_reason: 'person',
        }),
      );
      vi.mocked(notify.error).mockClear();
      const { result } = setup();
      await act(() =>
        result.current.mutateAsync({ messageId: 'igcm_1', confirmResend: false }),
      );
      expect(notify.error).toHaveBeenCalledWith(
        "Still not sent: @sunny can't receive messages from you",
        { id: 'inbox-still-not-sent' },
      );
    });

    it.each([
      ['a confirmed "Send again" that reached nothing', 'no_answer', true],
      ['a plain retry the upkeep worker left unsettled', 'worker_lost', false],
    ])(
      'says "Still not confirmed", never "not sent", for %s (D32)',
      async (_case, reason, confirmResend) => {
        retryReply.mockReset().mockResolvedValue(
          messageFixture({
            sender_type: 'team_member',
            send_status: 'failed',
            failure_reason: reason,
          }),
        );
        vi.mocked(notify.error).mockClear();
        const { result } = setup();
        await act(() =>
          result.current.mutateAsync({ messageId: 'igcm_1', confirmResend }),
        );
        expect(notify.error).toHaveBeenCalledTimes(1);
        expect(notify.error).toHaveBeenCalledWith(
          "Still not confirmed: Instagram didn't confirm it arrived — wait a moment before sending again",
          { id: 'inbox-still-not-confirmed' },
        );
      },
    );

    it('raises no "Still not sent" for a 409 maybe-delivered refusal', async () => {
      retryReply.mockReset().mockRejectedValue(
        new HttpError('maybe', 409, '/retry', 'POST', {
          error: { reason: 'instagram_message_maybe_delivered' },
        }),
      );
      vi.mocked(notify.error).mockClear();
      const { result } = setup();
      await act(() =>
        expect(
          result.current.mutateAsync({ messageId: 'igcm_1', confirmResend: false }),
        ).rejects.toBeInstanceOf(HttpError),
      );
      expect(notify.error).not.toHaveBeenCalledWith(
        expect.stringContaining('Still not sent'),
        expect.anything(),
      );
    });

    it('says "Still not sent" once for a double tap that joined the first retry', async () => {
      const answer = Promise.withResolvers<ReturnType<typeof messageFixture>>();
      retryReply.mockReset().mockReturnValue(answer.promise);
      vi.mocked(notify.error).mockClear();
      const { result } = setup();
      const vars = { messageId: 'igcm_1', confirmResend: false };
      let first: Promise<unknown> = Promise.resolve();
      let second: Promise<unknown> = Promise.resolve();
      act(() => {
        first = result.current.mutateAsync(vars);
        second = result.current.mutateAsync(vars);
      });
      await act(async () => {
        answer.resolve(
          messageFixture({
            sender_type: 'team_member',
            send_status: 'failed',
            failure_reason: 'person',
          }),
        );
        await Promise.all([first, second]);
      });
      expect(retryReply).toHaveBeenCalledTimes(1);
      expect(notify.error).toHaveBeenCalledTimes(1);
    });

    it('stays silent when the retry went', async () => {
      retryReply
        .mockReset()
        .mockResolvedValue(
          messageFixture({ sender_type: 'team_member', send_status: 'sent' }),
        );
      vi.mocked(notify.error).mockClear();
      vi.mocked(notify.success).mockClear();
      const { result } = setup();
      await act(() =>
        result.current.mutateAsync({ messageId: 'igcm_1', confirmResend: true }),
      );
      expect(notify.error).not.toHaveBeenCalled();
      expect(notify.success).not.toHaveBeenCalled();
    });
  });
});
