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
  useRetryReply,
  useSendAttachment,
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
  return { promise: resolvers.promise, resolve: resolvers.resolve };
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

  describe('useSendAttachment — "Sent" only for a file that went (#63)', () => {
    const conversation = conversationFixture();
    const photo = new File(['bytes'], 'photo.jpg', { type: 'image/jpeg' });

    async function send(answer: Message) {
      sendAttachment.mockReset().mockResolvedValue(answer);
      vi.mocked(notify.success).mockClear();
      const client = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
      });
      const invalidate = vi.spyOn(client, 'invalidateQueries');
      const { result } = renderHook(() => useSendAttachment(conversation), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        ),
      });
      await act(() => result.current.mutateAsync(photo));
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

    it('moves the lists, the counts and the log either way', async () => {
      const { invalidated } = await send(
        messageFixture({ kind: 'image', send_status: 'failed' }),
      );
      expect(invalidated).toEqual(
        expect.arrayContaining([
          inboxQueryKeys.lists('org_1'),
          inboxQueryKeys.counts('org_1'),
          inboxQueryKeys.messages('org_1', conversation.id),
        ]),
      );
    });
  });

  describe('useSendReply — the bubble shows before the server answers', () => {
    type Pages = InfiniteData<ListPage<Message>, string | undefined>;
    const conversation = conversationFixture();
    const key = inboxQueryKeys.messages('org_1', conversation.id);
    const older = messageFixture({ id: 'igcm_older', text: 'Earlier' });

    function setup() {
      const client = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
      });
      client.setQueryData<Pages>(key, {
        pages: [
          { rows: [older], next: null, hasMore: false },
          { rows: [messageFixture({ id: 'igcm_oldest' })], next: null, hasMore: false },
        ],
        pageParams: [undefined, 'cursor'],
      });
      const { result } = renderHook(() => useSendReply(conversation), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        ),
      });
      const ids = () =>
        client.getQueryData<Pages>(key)?.pages[0]?.rows.map((row) => row.id);
      return { client, result, ids };
    }

    it('puts a sending bubble on the newest page, then swaps in the saved reply', async () => {
      const answer = deferredMessage();
      sendReply.mockReturnValue(answer.promise);
      const { client, result, ids } = setup();
      let sent: Promise<Message> = Promise.resolve(older);
      act(() => {
        sent = result.current.mutateAsync({ text: 'On my way', pendingId: 'pending_a' });
      });
      await waitFor(() => expect(ids()).toEqual(['pending_a', 'igcm_older']));
      const pending = client.getQueryData<Pages>(key)?.pages[0]?.rows[0];
      expect(pending).toMatchObject({ text: 'On my way', send_status: 'sending' });
      // The older page is left alone.
      expect(client.getQueryData<Pages>(key)?.pages[1]?.rows[0]?.id).toBe('igcm_oldest');

      const saved = messageFixture({
        id: 'igcm_saved',
        sender_type: 'team_member',
        send_status: 'sent',
      });
      await act(async () => {
        answer.resolve(saved);
        await sent;
      });
      expect(ids()).toEqual(['igcm_saved', 'igcm_older']);
    });

    it('keeps one copy when a poll already brought the saved reply', async () => {
      const saved = messageFixture({ id: 'igcm_saved', sender_type: 'team_member' });
      const answer = deferredMessage();
      sendReply.mockReturnValue(answer.promise);
      const { client, result, ids } = setup();
      let sent: Promise<Message> = Promise.resolve(older);
      act(() => {
        sent = result.current.mutateAsync({ text: 'Hi', pendingId: 'pending_b' });
      });
      await waitFor(() => expect(ids()).toEqual(['pending_b', 'igcm_older']));
      client.setQueryData<Pages>(key, (old) =>
        old
          ? {
              ...old,
              pages: old.pages.map((page, index) =>
                index === 0 ? { ...page, rows: [saved, ...page.rows] } : page,
              ),
            }
          : old,
      );
      await act(async () => {
        answer.resolve(saved);
        await sent;
      });
      expect(ids()).toEqual(['igcm_saved', 'igcm_older']);
    });

    it('takes the bubble away again when the request is refused', async () => {
      sendReply.mockRejectedValue(new Error('refused'));
      const { result, ids } = setup();
      await act(async () => {
        await result.current
          .mutateAsync({ text: 'Hi', pendingId: 'pending_c' })
          .catch(() => undefined);
      });
      expect(ids()).toEqual(['igcm_older']);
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
        () => useRetryReply({ conversationId: 'igc_1', handle: '@sunny' }),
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
