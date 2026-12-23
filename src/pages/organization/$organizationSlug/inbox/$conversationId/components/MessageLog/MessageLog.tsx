import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { notifyError } from '@/shared/errors/errorHandler.ts';
import { isClientRefusal } from '@/shared/errors/HttpError.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useMyMembershipId } from '@/shared/hooks/useMyMembership/index.ts';
import { ArrowDown, Lock } from '@/shared/icons/index.ts';
import { guardUnsentWork } from '@/shared/tenancy/guard-unsent-work.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import {
  useFreshMediaLinks,
  useMessages,
  useReactToMessage,
  useRetryReply,
} from '../../../shared/hooks/useInbox/index.ts';
import type { Message } from '../../../shared/inbox-contracts.ts';
import { isMaybeDeliveredRefusal, isMaybeSent } from '../../../shared/reply-failure.ts';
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

/** The resend confirm's reply, kept after it closes so the panel's exit still reads it. */
interface ResendConfirmState {
  message: Message;
  /** The chat it was opened in: the log is not remounted when another chat opens. */
  conversationId: string;
  isOpen: boolean;
}

/**
 * "@handle may already have this message — Send it again?" (#2), quoting the reply it is about
 * (its text, when it has one), so the member knows which one goes again.
 */
function ResendConfirm({
  confirm,
  handle,
  onClose,
  onSendAgain,
}: {
  confirm: ResendConfirmState | null;
  handle: string;
  onClose: () => void;
  onSendAgain: () => Promise<void>;
}) {
  const { t } = useTranslation(INBOX_NS);
  const quote = confirm?.message.text;
  return (
    <ConfirmDialog
      open={confirm?.isOpen ?? false}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t(INBOX_KEYS.message.resendTitle, { name: handle })}
      description={
        <>
          {quote ? (
            <span
              dir="auto"
              data-testid={INBOX_TEST_IDS.resendConfirmQuote}
              className="border-border text-foreground mb-2 line-clamp-3 border-s-2 ps-3 wrap-anywhere whitespace-pre-wrap"
            >
              {quote}
            </span>
          ) : null}
          {t(INBOX_KEYS.message.resendBody)}
        </>
      }
      confirmLabel={t(INBOX_KEYS.message.resendAccept)}
      testIds={{
        dialog: INBOX_TEST_IDS.resendConfirm,
        cancel: INBOX_TEST_IDS.resendConfirmCancel,
        accept: INBOX_TEST_IDS.resendConfirmAccept,
      }}
      onConfirm={onSendAgain}
    />
  );
}

/**
 * The resend flow of one log (#2): a "Maybe sent" reply's Retry asks first; a plain retry
 * refused as maybe delivered asks too — unless another reply's confirm is open, which is never
 * swapped under the member (that refusal toasts); every other refusal toasts. The confirm is a
 * snapshot of one reply, so it closes once the log reads that reply as no longer failed (a late
 * echo settled it, a teammate sent it — "Send again" would be refused) or once the log moves to
 * another chat (Back: the quote would sit under another handle, and "Send again" would miss).
 */
function useResendFlow({
  retry,
  conversationId,
  rowsById,
}: {
  retry: ReturnType<typeof useRetryReply>['retry'];
  conversationId: string;
  /** The log's rows as last read, by id: the live state of the reply the confirm is about. */
  rowsById: ReadonlyMap<string, Message>;
}) {
  // The reply awaiting "Send again" (#2): one confirm at a time.
  const [resendConfirm, setResendConfirm] = useState<ResendConfirmState | null>(null);
  // Whose confirm is open, for a retry's late answer (its callback holds a stale state).
  const openResendIdRef = useRef<string | null>(null);
  const openResend = (failed: Message) => {
    openResendIdRef.current = failed.id;
    setResendConfirm({ message: failed, conversationId, isOpen: true });
  };
  const live = resendConfirm ? rowsById.get(resendConfirm.message.id) : undefined;
  const isStale =
    resendConfirm !== null &&
    (resendConfirm.conversationId !== conversationId ||
      (live !== undefined && live.send_status !== 'failed'));
  // Closed in this very render — never a frame of the stale quote — and kept closed.
  if (isStale && resendConfirm.isOpen) {
    setResendConfirm({ ...resendConfirm, isOpen: false });
  }
  useEffect(() => {
    if (isStale) openResendIdRef.current = null;
  }, [isStale]);
  const closeResend = () => {
    openResendIdRef.current = null;
    setResendConfirm((current) => (current ? { ...current, isOpen: false } : current));
  };
  const retryReply = (failed: Message) => {
    if (isMaybeSent(failed.failure_reason)) {
      openResend(failed);
      return;
    }
    const sending = retry.mutateAsync({ messageId: failed.id, confirmResend: false });
    guardUnsentWork(sending);
    // On the promise, not on `mutate`: with several retries in line, only the last one's
    // callbacks would run.
    sending.catch((error: unknown) => {
      // magnozy-be knows it may have arrived (a reason the log has not read yet): ask —
      // unless another reply's confirm is open, which is never swapped under the member.
      const asksAboutAnother =
        openResendIdRef.current !== null && openResendIdRef.current !== failed.id;
      if (isMaybeDeliveredRefusal(error) && !asksAboutAnother) openResend(failed);
      else notifyError(error);
    });
  };
  const sendAgain = async () => {
    if (!resendConfirm || isStale) return;
    try {
      const sending = retry.mutateAsync({
        messageId: resendConfirm.message.id,
        confirmResend: true,
      });
      guardUnsentWork(sending);
      await sending;
    } catch (error) {
      notifyError(error);
      // A refusal answers the same on a second press (the log is read again): close. A dropped
      // connection or a 5xx may not: stay open for another try.
      if (isClientRefusal(error)) return;
      throw error;
    }
  };
  return { confirm: resendConfirm, retryReply, closeResend, sendAgain };
}

/**
 * The message log (`role="log"`): oldest at the top, so the API's newest-first
 * pages are reversed; older pages load at the top on demand. It opens at the newest
 * message and follows new ones while it is there; once the member scrolls up it stays
 * put and a button says how many messages arrived (`useLogPlace`, Round 3 bug 11; lane 12 #10).
 * Reactions are not messages here — they ride on the message they answer.
 * A reply that may already have arrived is sent again only after the member
 * confirms it (#2): its Retry, or a plain retry magnozy-be refused as maybe
 * delivered, opens one confirm whose "Send again" posts `confirm_resend`. A
 * refusal of "Send again" closes it (the log is read again); a dropped
 * connection or a 5xx keeps it open for another try.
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
  const { retry, retryingIds } = useRetryReply({ conversationId, handle });
  const askForFreshLinks = useFreshMediaLinks(conversationId);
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
  const resend = useResendFlow({ retry, conversationId, rowsById: byId });
  const lastSeenId = [...messages]
    .reverse()
    .find((message) => message.sender_type !== 'contact' && message.seen_at)?.id;

  const { scroller, contentBox, onScroll, newCount, hold, toNewest } = useLogPlace({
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
              onClick={() => {
                // Older messages go above: the reader stays with them, not pulled to the newest.
                hold();
                list.fetchNextPage();
              }}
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
                  isWindowOpen={!windowClosed}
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
                  onRetry={canWrite ? resend.retryReply : undefined}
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
        onErrorCapture={(event) => {
          // A picture that will not load is tried as a video last (`MessageMedia`): that one is final.
          if (event.target instanceof HTMLVideoElement) askForFreshLinks();
        }}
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
      <ResendConfirm
        confirm={resend.confirm}
        handle={handle}
        onClose={resend.closeResend}
        onSendAgain={resend.sendAgain}
      />
    </div>
  );
}
