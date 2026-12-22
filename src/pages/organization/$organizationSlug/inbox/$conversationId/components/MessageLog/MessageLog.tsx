import {
  Fragment,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
import { Lock } from '@/shared/icons/index.ts';

import {
  INBOX_KEYS,
  INBOX_NS,
  INBOX_TEST_IDS,
  LOG_AT_BOTTOM_SLACK_PX,
} from '../../../inbox.constants.ts';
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
  retry: ReturnType<typeof useRetryReply>;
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
    retry.mutate(
      { messageId: failed.id, confirmResend: false },
      {
        onError: (error) => {
          // magnozy-be knows it may have arrived (a reason the log has not read yet): ask —
          // unless another reply's confirm is open, which is never swapped under the member.
          const asksAboutAnother =
            openResendIdRef.current !== null && openResendIdRef.current !== failed.id;
          if (isMaybeDeliveredRefusal(error) && !asksAboutAnother) openResend(failed);
          else notifyError(error);
        },
      },
    );
  };
  const sendAgain = async () => {
    if (!resendConfirm || isStale) return;
    try {
      await retry.mutateAsync({
        messageId: resendConfirm.message.id,
        confirmResend: true,
      });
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
 * Keeps the newest message in view while the reader is at the bottom (lane 12 #10, D21): the
 * log remembers whether they are — true on opening a conversation and on any scroll that ends
 * within `LOG_AT_BOTTOM_SLACK_PX` of the bottom, false only on a scroll that moved UP (the
 * reader's own; the log's own pin only ever moves down, so content that grew in the same frame
 * as the pin's scroll never lets go) — and a `ResizeObserver` on the scroller and on its list
 * scrolls to the newest whenever either changes size while they are: the contact strip
 * appearing, a picture loading. A reader who scrolled up stays where they are, and `release()`
 * lets go before older messages are loaded above (a first page that fits keeps its place, the
 * older messages and "Load older" in view). No `ResizeObserver` (an old engine) → no follow; the
 * scroll on a new message still happens.
 */
function useStayAtBottom({
  scroller,
  list,
  conversationId,
  isListShown,
}: {
  scroller: RefObject<HTMLDivElement | null>;
  list: RefObject<HTMLOListElement | null>;
  conversationId: string;
  /** The list is drawn (not the spinner or the error): there is something to observe. */
  isListShown: boolean;
}) {
  const atBottom = useRef(true);
  /** Where the last scroll left the log, to tell a scroll up from the pin's own scroll down. */
  const lastTop = useRef(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the conversation id is a reset trigger, not a read — each conversation opens at its newest message
  useLayoutEffect(() => {
    atBottom.current = true;
    lastTop.current = 0;
  }, [conversationId]);
  useEffect(() => {
    const element = scroller.current;
    const content = list.current;
    if (!(element && content && isListShown)) return;
    lastTop.current = element.scrollTop;
    const onScroll = () => {
      const top = element.scrollTop;
      const below = element.scrollHeight - top - element.clientHeight;
      if (below <= LOG_AT_BOTTOM_SLACK_PX) atBottom.current = true;
      else if (top < lastTop.current) atBottom.current = false;
      lastTop.current = top;
    };
    element.addEventListener('scroll', onScroll, { passive: true });
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => {
            if (atBottom.current) element.scrollTop = element.scrollHeight;
          });
    observer?.observe(element);
    observer?.observe(content);
    return () => {
      element.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, [isListShown, list, scroller]);
  const release = useCallback(() => {
    atBottom.current = false;
  }, []);
  return { release };
}

/**
 * The message log (`role="log"`): oldest at the top, so the API's newest-first
 * pages are reversed; older pages load at the top on demand. It scrolls to the
 * newest message when the conversation opens and when a message arrives, and keeps it in view
 * while the reader is at the bottom (`useStayAtBottom`, #10).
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
  const retry = useRetryReply({ conversationId, handle });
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
  const listElement = useRef<HTMLOListElement>(null);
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

  useLayoutEffect(() => {
    const element = scroller.current;
    if (element && newestId) element.scrollTop = element.scrollHeight;
  }, [newestId]);
  const stayAtBottom = useStayAtBottom({
    scroller,
    list: listElement,
    conversationId,
    isListShown: !(list.isPending || (list.isError && messages.length === 0)),
  });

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
              onClick={() => {
                // Older messages go above: the reader stays with them, not pulled to the newest.
                stayAtBottom.release();
                void list.fetchNextPage();
              }}
              isLoading={list.isFetchingNextPage}
              data-testid={INBOX_TEST_IDS.loadOlder}
            >
              {t(INBOX_KEYS.thread.loadOlder)}
            </Button>
          </div>
        ) : null}
        <ol ref={listElement} className="flex flex-col gap-2">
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
                  onRetry={resend.retryReply}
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
      <ResendConfirm
        confirm={resend.confirm}
        handle={handle}
        onClose={resend.closeResend}
        onSendAgain={resend.sendAgain}
      />
    </>
  );
}
