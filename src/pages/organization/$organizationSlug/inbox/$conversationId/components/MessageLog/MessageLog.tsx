import { Fragment, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useMyMembershipId } from '@/shared/hooks/useMyMembership/index.ts';
import { ArrowDown, Lock } from '@/shared/icons/index.ts';
import { guardUnsentWork } from '@/shared/tenancy/guard-unsent-work.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import {
  useMessages,
  useReactToMessage,
  useRetryReply,
} from '../../../shared/hooks/useInbox/index.ts';
import type { Message } from '../../../shared/inbox-contracts.ts';
import { MessageBubble } from '../MessageBubble/index.ts';
import { useLogPlace } from './useLogPlace.ts';

/** A gap this long between two messages opens a new centred time line, as Instagram does. */
const TIME_BLOCK_GAP_MILLISECONDS = 60 * 60 * 1000;

/** Whether `message` opens a time block: the first message, or an hour or more after the last. */
function startsTimeBlock(previous: Message | undefined, message: Message): boolean {
  if (!previous) return true;
  return (
    Date.parse(message.sent_at) - Date.parse(previous.sent_at) >=
    TIME_BLOCK_GAP_MILLISECONDS
  );
}

/** Two messages from one side (same sender kind and person) run together in one group. */
function sameRun(previous: Message | undefined, message: Message): boolean {
  if (!previous) return false;
  return (
    previous.sender_type === message.sender_type &&
    previous.sent_by?.member_id === message.sent_by?.member_id &&
    previous.automation?.id === message.automation?.id &&
    previous.broadcast?.id === message.broadcast?.id
  );
}

/** The time line's label, like the phone preview's "Today 9:41": weekday and time, or the date. */
function timeLineLabel({
  iso,
  formatDate,
}: {
  iso: string;
  formatDate: (iso: string, options?: Intl.DateTimeFormatOptions) => string;
}): string {
  const age = Math.abs(Date.now() - Date.parse(iso));
  const withinWeek = age < 6 * 24 * 60 * 60 * 1000;
  return formatDate(
    iso,
    withinWeek
      ? { weekday: 'short', hour: 'numeric', minute: '2-digit' }
      : { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' },
  );
}

/**
 * The message log (`role="log"`): oldest at the top, so the API's newest-first
 * pages are reversed; older pages load at the top on demand. It opens at the newest
 * message and follows new ones while it is there; once the member scrolls up it stays
 * put and a button says how many messages arrived (`useLogPlace`, Round 3 bug 11).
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
  const { formatNumber, formatDate } = useLocaleFormat();
  const list = useMessages(conversationId);
  const { retry, retryingIds } = useRetryReply(conversationId);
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
  const myMembershipId = useMyMembershipId();
  const messages = useMemo(
    () => list.rows.filter((message) => message.kind !== 'reaction').reverse(),
    [list.rows],
  );
  const newestId = messages.at(-1)?.id;
  const byId = useMemo(
    () => new Map(list.rows.map((message) => [message.id, message])),
    [list.rows],
  );
  const lastSeenId = [...messages]
    .reverse()
    .find((message) => message.sender_type !== 'contact' && message.seen_at)?.id;

  const { scroller, contentBox, onScroll, newCount, toNewest } = useLogPlace({
    conversationId,
    messages,
    myMembershipId,
  });
  const goToNewest = () => {
    toNewest();
    // The button goes away: keep the keyboard on the log.
    scroller.current?.focus({ preventScroll: true });
  };

  const content = () => {
    if (list.isPending) {
      return (
        <div className="flex flex-1 items-center justify-center">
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
        <ol className="flex flex-col gap-2">
          {messages.map((message, index) => {
            const previous = messages[index - 1];
            const next = messages[index + 1];
            const timeLine = startsTimeBlock(previous, message);
            return (
              <Fragment key={message.id}>
                {timeLine ? (
                  <li
                    data-slot="time-line"
                    className="text-muted-foreground mt-3 self-center text-[0.6875rem] first:mt-0"
                  >
                    {timeLineLabel({ iso: message.sent_at, formatDate })}
                  </li>
                ) : null}
                <MessageBubble
                  message={message}
                  isLastSeen={message.id === lastSeenId}
                  isNewest={message.id === newestId}
                  quoted={
                    message.reply_to_message_id
                      ? byId.get(message.reply_to_message_id)
                      : undefined
                  }
                  joinsPrevious={!timeLine && sameRun(previous, message)}
                  joinsNext={
                    next !== undefined &&
                    !startsTimeBlock(message, next) &&
                    sameRun(message, next)
                  }
                  onRetry={
                    canWrite
                      ? (failed) => guardUnsentWork(retry.mutateAsync(failed.id))
                      : undefined
                  }
                  retrying={retryingIds.includes(message.id)}
                  loved={loved.has(message.id)}
                  onReact={canWrite ? toggleLove : undefined}
                />
              </Fragment>
            );
          })}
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
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scroller}
        role="log"
        tabIndex={-1}
        aria-label={t(INBOX_KEYS.thread.logAria, { handle })}
        data-testid={INBOX_TEST_IDS.log}
        data-slot="message-log"
        onScroll={onScroll}
        className="bg-card min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 outline-none [overflow-anchor:none]"
      >
        <div ref={contentBox} className="flex min-h-full flex-col">
          {content()}
        </div>
      </div>
      {newCount > 0 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <Button
            type="button"
            size="sm"
            onClick={goToNewest}
            data-testid={INBOX_TEST_IDS.newMessages}
            className="pointer-events-auto"
          >
            {t(INBOX_KEYS.thread.newMessages, {
              count: newCount,
              formattedCount: formatNumber(newCount),
            })}
            <ArrowDown aria-hidden />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
