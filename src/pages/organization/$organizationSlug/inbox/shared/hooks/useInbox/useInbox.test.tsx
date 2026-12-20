import {
  type InfiniteData,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ListPage } from '@/shared/api/fetch-list-page.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { conversationFixture, messageFixture } from '../../inbox.fixtures.ts';
import type { Message } from '../../inbox-contracts.ts';
import { inboxQueryKeys } from '../../inbox-query-keys.ts';
import { conversationHandle, useConversations, useSendReply } from './useInbox.ts';

const { listConversations, sendReply } = vi.hoisted(() => ({
  listConversations: vi.fn(),
  sendReply: vi.fn(),
}));
vi.mock('../../inbox-api.ts', () => ({ listConversations, sendReply }));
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
});
