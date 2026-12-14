import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import i18n from '@/lib/i18n/i18n.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useCursorList } from '@/shared/hooks/useCursorList/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { INBOX_CHANGES_POLL_MS, INBOX_KEYS, INBOX_NS } from '../../../inbox.constants.ts';
import type { InboxFilter } from '../../../inbox.search.ts';
import * as api from '../../inbox-api.ts';
import type { Conversation, Message } from '../../inbox-contracts.ts';
import { inboxQueryKeys } from '../../inbox-query-keys.ts';

/** The handle a toast names: `@username`, else the full name. */
export function conversationHandle(conversation: Pick<Conversation, 'contact'>): string {
  const { username, full_name: fullName } = conversation.contact;
  if (username) return `@${username}`;
  return fullName ?? '';
}

/** The team inbox, one filter and search at a time (cursor pages, newest first). */
export function useConversations(filter: InboxFilter, q: string) {
  const organizationId = useOrganizationId();
  return useCursorList<Conversation>({
    queryKey: inboxQueryKeys.list(organizationId, filter, q),
    queryFn: (after) => api.listConversations(filter, q, after),
    enabled: organizationId !== null,
    // The list renders RetryError for exactly this failure.
    notifyOnError: false,
  });
}

/**
 * Polls `GET …/conversations/changes` while the inbox is open (KICKOFF §5) and
 * refreshes what moved: the lists, the counts, and each changed conversation
 * and its messages. A cursor older than 24 hours asks for a full reload.
 */
export function useInboxChangesPolling() {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const since = useRef(new Date().toISOString());
  const changes = useAppQuery({
    queryKey: [...inboxQueryKeys.all(organizationId), 'changes'],
    queryFn: async () => {
      const answer = await api.listConversationChanges(since.current);
      since.current = answer.nextSince;
      return answer;
    },
    enabled: organizationId !== null,
    refetchInterval: INBOX_CHANGES_POLL_MS,
    refetchIntervalInBackground: false,
    // A missed poll is retried on the next tick; nothing to tell the user.
    notifyOnError: false,
  });
  const answer = changes.data;
  useEffect(() => {
    if (!answer) return;
    if (!answer.isFullReloadNeeded && answer.changedIds.length === 0) return;
    void queryClient.invalidateQueries({
      queryKey: inboxQueryKeys.lists(organizationId),
    });
    void queryClient.invalidateQueries({
      queryKey: inboxQueryKeys.counts(organizationId),
    });
    for (const id of answer.changedIds) {
      void queryClient.invalidateQueries({
        queryKey: inboxQueryKeys.conversation(organizationId, id),
      });
      void queryClient.invalidateQueries({
        queryKey: inboxQueryKeys.messages(organizationId, id),
      });
    }
  }, [answer, organizationId, queryClient]);
}

/** One conversation (the pane's header and composer state). */
export function useConversation(id: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: inboxQueryKeys.conversation(organizationId, id),
    queryFn: () => api.getConversation(id),
    enabled: organizationId !== null && id !== '',
    // The pane renders its own not-found / retry state.
    notifyOnError: false,
  });
}

/** A conversation's messages, newest first, older pages on demand. */
export function useMessages(id: string) {
  const organizationId = useOrganizationId();
  return useCursorList<Message>({
    queryKey: inboxQueryKeys.messages(organizationId, id),
    queryFn: (after) => api.listMessages(id, after),
    enabled: organizationId !== null && id !== '',
    notifyOnError: false,
  });
}

/** Keys every conversation write refreshes: the lists, the counts and every open conversation. */
function useConversationWriteKeys() {
  const organizationId = useOrganizationId();
  return [
    inboxQueryKeys.lists(organizationId),
    inboxQueryKeys.counts(organizationId),
    inboxQueryKeys.conversations(organizationId),
  ];
}

/** Take a conversation (the automations wait while the caller holds it). */
export function useTakeConversation() {
  return useAppMutation({
    mutationFn: (conversation: Conversation) => api.takeConversation(conversation.id),
    invalidateKeys: useConversationWriteKeys(),
    successMessage: (_data, conversation) =>
      i18n.t(INBOX_KEYS.toast.take, {
        ns: INBOX_NS,
        handle: conversationHandle(conversation),
      }),
  });
}

/** Release one: nobody holds it, the automations resume. */
export function useReleaseConversation() {
  return useAppMutation({
    mutationFn: (conversation: Conversation) => api.releaseConversation(conversation.id),
    invalidateKeys: useConversationWriteKeys(),
    successMessage: (_data, conversation) =>
      i18n.t(INBOX_KEYS.toast.release, {
        ns: INBOX_NS,
        handle: conversationHandle(conversation),
      }),
  });
}

/** Mark one read for the team — silent: on open, and the phone's swipe (inbox.md › Row click). */
export function useMarkConversationRead() {
  return useAppMutation({
    mutationFn: (id: string) => api.markConversationRead(id),
    invalidateKeys: useConversationWriteKeys(),
    // Opening a chat is not an action the user asked to hear about.
    notifyOnError: false,
  });
}

/** Send a team reply; the answer is the saved reply (sent, or failed with Retry). */
export function useSendReply(conversation: Conversation) {
  const organizationId = useOrganizationId();
  return useAppMutation({
    mutationFn: (text: string, action) =>
      api.sendReply(conversation.id, text, action.idempotencyKey),
    invalidateKeys: [
      ...useConversationWriteKeys(),
      inboxQueryKeys.messages(organizationId, conversation.id),
    ],
    // A reply Meta refused still answers 200 (saved `failed`): the log shows
    // "Not sent" + Retry under it, so only a reply that went is confirmed.
    onSuccess: (message) => {
      if (message.send_status === 'failed') return;
      notify.success(
        i18n.t(INBOX_KEYS.toast.sent, {
          ns: INBOX_NS,
          handle: conversationHandle(conversation),
        }),
      );
    },
  });
}

/** Send a failed reply again, on the same message. */
export function useRetryReply(conversationId: string) {
  const organizationId = useOrganizationId();
  return useAppMutation({
    mutationFn: (messageId: string, action) =>
      api.retryReply(conversationId, messageId, action.idempotencyKey),
    invalidateKeys: [inboxQueryKeys.messages(organizationId, conversationId)],
  });
}

/** Heart one of her messages, or take the heart back (nothing is stored server-side). */
export function useReactToMessage(conversationId: string) {
  return useAppMutation({
    mutationFn: ({ messageId, loved }: { messageId: string; loved: boolean }) =>
      api.reactToMessage(conversationId, messageId, loved),
  });
}

/** The contact behind a conversation (the thread's contact strip). */
export function useConversationContact(contactId: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [...inboxQueryKeys.all(organizationId), 'contact', contactId],
    queryFn: () => api.getConversationContact(contactId),
    enabled: organizationId !== null && contactId !== '',
    // The strip simply stays empty; the thread itself still reads.
    notifyOnError: false,
  });
}

/** The account's tag colours, so a tag chip here reads as in the audience (D121). */
export function useTagColors(channelAccountId: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [...inboxQueryKeys.all(organizationId), 'tag-colors', channelAccountId],
    queryFn: () => api.listTagColors(channelAccountId),
    enabled: organizationId !== null && channelAccountId !== '',
    staleTime: 60_000,
    // Without it every tag still reads in its name's swatch.
    notifyOnError: false,
  });
}

/** Mark one unread for the team again (`POST …/unread`); the lists and counts follow. */
export function useMarkConversationUnread() {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  return useAppMutation({
    mutationFn: (conversation: Conversation) =>
      api.markConversationUnread(conversation.id),
    invalidateKeys: [
      inboxQueryKeys.lists(organizationId),
      inboxQueryKeys.counts(organizationId),
    ],
    onSuccess: (updated) => {
      queryClient.setQueryData(
        inboxQueryKeys.conversation(organizationId, updated.id),
        updated,
      );
    },
    successMessage: (_data, conversation) =>
      i18n.t(INBOX_KEYS.toast.markedUnread, {
        ns: INBOX_NS,
        handle: conversationHandle(conversation),
      }),
  });
}

/** Send a picture, voice note or pdf (a `message-media` upload, then the message). */
export function useSendAttachment(conversation: Conversation) {
  const organizationId = useOrganizationId();
  return useAppMutation({
    mutationFn: (file: File, action) =>
      api.sendAttachment({
        conversationId: conversation.id,
        organizationId: organizationId ?? '',
        file,
        idempotencyKey: action.idempotencyKey,
      }),
    invalidateKeys: [inboxQueryKeys.messages(organizationId, conversation.id)],
    successMessage: () =>
      i18n.t(INBOX_KEYS.toast.sent, {
        ns: INBOX_NS,
        handle: conversationHandle(conversation),
      }),
  });
}
