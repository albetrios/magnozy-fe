import { useParams, useRouter } from '@tanstack/react-router';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { RetryError } from '@/shared/components/RetryError/index.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { isNotFound } from '@/shared/errors/HttpError.ts';
import {
  isUsableAccount,
  useChannelAccounts,
} from '@/shared/hooks/useChannelAccounts/index.ts';
import { useNow } from '@/shared/hooks/useNow/index.ts';
import { useChannelAccountStore } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { INBOX_KEYS, INBOX_NS } from '../inbox.constants.ts';
import { displayHandle } from '../shared/conversation-format.ts';
import {
  useConversation,
  useMarkConversationRead,
} from '../shared/hooks/useInbox/index.ts';
import { useInboxSearch } from '../shared/hooks/useInboxSearch/index.ts';
import type { Conversation } from '../shared/inbox-contracts.ts';
import { inboxHref } from '../shared/inbox-links.ts';
import { Composer, isReplyWindowClosed } from './components/Composer/index.ts';
import { ContactStrip } from './components/ContactStrip/index.ts';
import { MessageLog } from './components/MessageLog/index.ts';
import { ThreadHeader } from './components/ThreadHeader/index.ts';
import { CONVERSATION_TEST_IDS } from './conversation-id.constants.ts';

/**
 * Makes the conversation's own Instagram account the workspace's current one when it is opened
 * (lane 12 #8, D20) — from a row, a deep link or a link on another page alike — so the top bar,
 * and every screen scoped by it, name the account the replies go from. Once per opened
 * conversation, as soon as it and its account are loaded, through the identity menu's own
 * switch (`selectAccount`), before the first frame is painted (no flash of the old account);
 * never to a revoked account, and a pick the member makes afterwards while the chat stays open is
 * never undone. An account not listed yet (connected elsewhere moments ago, the list not read
 * again) or a failed read waits: the chat is followed once a read lists its account.
 */
function useFollowConversationAccount(conversation: Conversation | undefined) {
  const organizationId = useOrganizationStore((state) => state.organizationId);
  const { accounts, current, isLoading, isError } = useChannelAccounts();
  const followedFor = useRef<string | null>(null);
  const conversationId = conversation?.id;
  const accountId = conversation?.channel_account_id;
  const currentId = current?.id;
  useLayoutEffect(() => {
    if (!(conversationId && accountId && organizationId) || isLoading || isError) return;
    if (followedFor.current === conversationId) return;
    const listed = accounts.find((account) => account.id === accountId);
    if (!listed) return;
    followedFor.current = conversationId;
    if (isUsableAccount(listed) && accountId !== currentId) {
      useChannelAccountStore.getState().selectAccount(organizationId, accountId);
    }
  }, [
    accountId,
    accounts,
    conversationId,
    currentId,
    isError,
    isLoading,
    organizationId,
  ]);
}

/**
 * One conversation (inbox.md › Thread): header, the contact strip, the
 * message log and the composer (one per chat). Opening it marks it read for
 * the team, and so does each new message that arrives while it is open.
 */
export function ConversationPage() {
  const { t } = useTranslation(INBOX_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const conversationId = params.conversationId ?? '';
  const organizationSlug = params.organizationSlug ?? '';
  const router = useRouter();
  const { search } = useInboxSearch();
  const conversation = useConversation(conversationId);
  const markRead = useMarkConversationRead();
  const markedFor = useRef<string | null>(null);
  // One minute clock for the whole chat: the composer and the log's Retry read her window from
  // it, so both see it close on the same tick, before the conversation is read again (D33).
  const now = useNow();
  useFollowConversationAccount(conversation.data);

  const unread = conversation.data?.unread_count ?? 0;
  const lastMessageAt = conversation.data?.last_message.at ?? '';
  useEffect(() => {
    // Keyed on the chat AND its last message (#61): a new message in the open chat
    // marks it read again, the same message never twice — a failed mark keeps
    // its key, so no retry storm. The message's time goes with the mark, so a
    // mark for a newer message is its own write, not joined to one in flight.
    const markKey = `${conversationId}|${lastMessageAt}`;
    if (unread === 0 || markedFor.current === markKey) return;
    markedFor.current = markKey;
    markRead.mutate({ id: conversationId, at: lastMessageAt });
  }, [conversationId, lastMessageAt, markRead, unread]);

  const backToList = () => {
    void router.navigate({ href: inboxHref(organizationSlug, search) });
  };

  if (conversation.isPending) {
    return (
      <div
        className="flex flex-1 items-center justify-center"
        data-testid={CONVERSATION_TEST_IDS.page}
      >
        <Spinner className="size-6" />
      </div>
    );
  }
  const current = conversation.data;
  // A refresh in the background that failed leaves the chat, and the reply being typed, as they
  // are; only a chat never read, or one that is gone, gives way to the error.
  if (!current || isNotFound(conversation.error)) {
    return (
      <div
        className="flex flex-1 flex-col justify-center"
        data-testid={CONVERSATION_TEST_IDS.page}
      >
        <RetryError
          message={t(
            isNotFound(conversation.error)
              ? INBOX_KEYS.thread.notFound
              : INBOX_KEYS.thread.loadError,
          )}
          onRetry={() => void conversation.refetch()}
          isRetrying={conversation.isFetching}
        />
      </div>
    );
  }

  const handle = displayHandle(current);
  const windowClosed = isReplyWindowClosed({
    window: current.window,
    now: now.getTime(),
  });
  return (
    <section
      aria-label={t(INBOX_KEYS.thread.threadAria, { handle })}
      data-testid={CONVERSATION_TEST_IDS.page}
      className="flex min-h-0 flex-1 flex-col"
    >
      <ThreadHeader
        conversation={current}
        organizationSlug={organizationSlug}
        onBack={backToList}
      />
      <ContactStrip
        contactId={current.contact.id}
        accountId={current.channel_account_id}
      />
      <MessageLog
        conversationId={current.id}
        handle={handle}
        windowClosed={windowClosed}
        windowEndedAt={current.window.ends_at}
      />
      {/* Keyed by its chat (#59): another chat gets a new reply box — the typed text, a
          file waiting to send and a failed send's text never follow to another chat. */}
      <Composer key={current.id} conversation={current} now={now} />
    </section>
  );
}
