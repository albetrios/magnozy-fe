import { Fragment, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { notifyError } from '@/shared/errors/errorHandler.ts';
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
import { isMaybeDeliveredRefusal, isMaybeSent } from '../../../shared/reply-failure.ts';
import { MessageBubble } from '../MessageBubble/index.ts';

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
 * pages are reversed; older pages load at the top on demand. It scrolls to the
 * newest message when the conversation opens and when a message arrives.
 * Reactions are not messages here — they ride on the message they answer.
 * A reply that may already have arrived is sent again only after the member
 * confirms it (#2): its Retry, or a plain retry magnozy-be refused as maybe
 * delivered, opens one confirm whose "Send again" posts `confirm_resend`.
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
  const retry = useRetryReply({ conversationId, handle });
  // The reply awaiting "Send again" (#2): one confirm at a time.
  const [resendTarget, setResendTarget] = useState<Message | null>(null);
  const retryReply = (failed: Message) => {
    if (isMaybeSent(failed.failure_reason)) {
      setResendTarget(failed);
      return;
    }
    retry.mutate(
      { messageId: failed.id, confirmResend: false },
      {
        onError: (error) => {
          // magnozy-be knows it may have arrived (a reason the log has not read yet): ask.
          if (isMaybeDeliveredRefusal(error)) setResendTarget(failed);
          else notifyError(error);
        },
      },
    );
  };
  const resend = async () => {
    if (!resendTarget) return;
    try {
      await retry.mutateAsync({ messageId: resendTarget.id, confirmResend: true });
    } catch (error) {
      // The confirm stays open on a failure; the toast says why.
      notifyError(error);
      throw error;
    }
  };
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
  const byId = useMemo(
    () => new Map(list.rows.map((message) => [message.id, message])),
    [list.rows],
  );
  const lastSeenId = [...messages]
    .reverse()
    .find((message) => message.sender_type !== 'contact' && message.seen_at)?.id;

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
                  handle={handle}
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
                  onRetry={retryReply}
                  retrying={retry.isPending && retry.variables?.messageId === message.id}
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
    <>
      <div
        ref={scroller}
        role="log"
        aria-label={t(INBOX_KEYS.thread.logAria, { handle })}
        data-testid={INBOX_TEST_IDS.log}
        data-slot="message-log"
        className="bg-card min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
      >
        {content()}
      </div>
      <ConfirmDialog
        open={resendTarget !== null}
        onOpenChange={(open) => {
          if (!open) setResendTarget(null);
        }}
        title={t(INBOX_KEYS.message.resendTitle, { name: handle })}
        description={t(INBOX_KEYS.message.resendBody)}
        confirmLabel={t(INBOX_KEYS.message.resendAccept)}
        testIds={{
          dialog: INBOX_TEST_IDS.resendConfirm,
          cancel: INBOX_TEST_IDS.resendConfirmCancel,
          accept: INBOX_TEST_IDS.resendConfirmAccept,
        }}
        onConfirm={resend}
      />
    </>
  );
}
