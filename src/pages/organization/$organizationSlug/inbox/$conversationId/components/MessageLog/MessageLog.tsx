import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Lock } from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import {
  useMessages,
  useReactToMessage,
  useRetryReply,
} from '../../../shared/hooks/useInbox/index.ts';
import type { Message } from '../../../shared/inbox-contracts.ts';
import { MessageBubble } from '../MessageBubble/index.ts';

/**
 * The message log (`role="log"`): oldest at the top, so the API's newest-first
 * pages are reversed; older pages load at the top on demand. It scrolls to the
 * newest message when the conversation opens and when a message arrives.
 * Reactions are not messages here — they ride on the message they answer.
 */
export function MessageLog({
  conversationId,
  handle,
  windowClosed = false,
  windowEndedAt = null,
}: {
  conversationId: string;
  handle: string;
  /** The 24-hour reply window is shut: the log ends on the design's lock card. */
  windowClosed?: boolean;
  /** When the window shut (`window.ends_at`): the card's time, like a log line's. */
  windowEndedAt?: string | null;
}) {
  const { t } = useTranslation(INBOX_NS);
  const { formatNumber } = useLocaleFormat();
  const list = useMessages(conversationId);
  const retry = useRetryReply(conversationId);
  const react = useReactToMessage(conversationId);
  const canWrite = useCan({ permission: 'contact:update' });
  // magnozy-be stores no reaction: the hearts given here live for the session.
  const [loved, setLoved] = useState<ReadonlySet<string>>(new Set());
  const toggleLove = (message: Message, next: boolean) => {
    const apply = (on: boolean) =>
      setLoved((current) => {
        const copy = new Set(current);
        if (on) copy.add(message.id);
        else copy.delete(message.id);
        return copy;
      });
    apply(next);
    react.mutate({ messageId: message.id, loved: next }, { onError: () => apply(!next) });
  };
  const scroller = useRef<HTMLDivElement>(null);
  const messages = useMemo(
    () => list.rows.filter((message) => message.kind !== 'reaction').reverse(),
    [list.rows],
  );
  const newestId = messages.at(-1)?.id;
  const lastSeenId = [...messages]
    .reverse()
    .find((message) => message.sender_type === 'team_member' && message.seen_at)?.id;

  useLayoutEffect(() => {
    const element = scroller.current;
    if (element && newestId) element.scrollTop = element.scrollHeight;
  }, [newestId]);

  const content = () => {
    if (list.isPending) {
      return (
        <div className="flex h-full items-center justify-center">
          <Spinner className="size-6" />
        </div>
      );
    }
    if (list.isError && messages.length === 0) {
      return (
        <RetryError message={t(INBOX_KEYS.thread.loadError)} onRetry={list.refetch} />
      );
    }
    return (
      <>
        {list.hasNextPage ? (
          <div className="flex justify-center pb-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={list.fetchNextPage}
              isLoading={list.isFetchingNextPage}
              data-testid={INBOX_TEST_IDS.loadOlder}
            >
              {t(INBOX_KEYS.thread.loadOlder)}
            </Button>
          </div>
        ) : null}
        <ol className="flex flex-col gap-2.5">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isLastSeen={message.id === lastSeenId}
              onRetry={(failed) => retry.mutate(failed.id)}
              retrying={retry.isPending && retry.variables === message.id}
              loved={loved.has(message.id)}
              onReact={canWrite ? toggleLove : undefined}
            />
          ))}
          {windowClosed ? (
            <li
              data-slot="window-closed"
              data-testid={INBOX_TEST_IDS.windowClosed}
              className="mt-1 flex justify-center"
            >
              {/* The design's system line (prototype `sysWrap`): one centred pill on
                  desktop; on a narrow log it wraps into a card — the lock above the
                  text, the time at the end. */}
              <span
                role="note"
                className="bg-muted text-muted-foreground flex max-w-full flex-wrap items-center justify-center gap-1.75 rounded-3xl px-3 py-1 text-center text-[0.78125rem] leading-[1.4]"
              >
                <Lock className="size-3.25 flex-none" aria-hidden />
                <span className="font-semibold">{t(INBOX_KEYS.thread.windowClosed)}</span>
                {windowEndedAt ? (
                  <span className="ms-auto text-[0.6875rem] whitespace-nowrap">
                    {formatAgo(windowEndedAt, formatNumber)}
                  </span>
                ) : null}
              </span>
            </li>
          ) : null}
        </ol>
      </>
    );
  };

  return (
    <div
      ref={scroller}
      role="log"
      aria-label={t(INBOX_KEYS.thread.logAria, { handle })}
      data-testid={INBOX_TEST_IDS.log}
      className="bg-background min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
    >
      {content()}
    </div>
  );
}
