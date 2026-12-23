import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
  type ChangeEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
} from 'react';
import { useForm, type UseFormReturn, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { utf8ByteLength } from '@/lib/utf8-byte-length.ts';
import { cn } from '@/lib/utils.ts';
import { civilDayReading } from '@/shared/api/app/app-time.ts';
import {
  MESSAGE_IMAGE_CONTENT_TYPES,
  MESSAGE_MEDIA_MAX_BYTES_BY_TYPE,
  messageMediaProblem,
} from '@/shared/api/uploads-api.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { Textarea } from '@/shared/components/ui/textarea.tsx';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip.tsx';
import { type AppClock, useAppClock } from '@/shared/hooks/useAppClock/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue/index.ts';
import { resetFormInPlace } from '@/shared/hooks/useEditingRecord/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  Clock,
  Eye,
  FileIcon,
  ImageIcon,
  Lock,
  Paperclip,
  Send,
} from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';
import { guardUnsentWork } from '@/shared/tenancy/guard-unsent-work.ts';
import { useMyOrganizationSummaries } from '@/shared/tenancy/my-organization-summaries.ts';

import {
  COMPOSER_MAX_HEIGHT_CLASS,
  COMPOSER_ROOM_ANNOUNCE_MS,
  COMPOSER_ROOM_LEFT_FROM_BYTES,
  COMPOSER_ROOM_LOW_BYTES,
  INBOX_KEYS,
  INBOX_NS,
  INBOX_TEST_IDS,
} from '../../../inbox.constants.ts';
import { displayHandle } from '../../../shared/conversation-format.ts';
import { useSendReply } from '../../../shared/hooks/useInbox/index.ts';
import {
  type Conversation,
  newPendingReplyId,
  REPLY_MAX_BYTES,
  type ReplyForm,
  replyFormSchema,
} from '../../../shared/inbox-contracts.ts';
import { inboxQueryKeys } from '../../../shared/inbox-query-keys.ts';
import { isBlankText } from '../../../shared/reply-text.ts';
import {
  inPressOrder,
  keepRefusedReply,
  nextSendOrder,
  type RefusedReply,
  subscribeRefusedReplies,
  takeRefusedReplies,
} from './refused-replies.ts';
import { isReplyWindowClosed, replyWindowOf } from './reply-window.ts';

const MINUTE_MS = 60_000;

/** "3h 12m" until the window closes. */
function timeLeft(endsAt: string, now: Date): string {
  const minutes = Math.max(
    0,
    Math.floor((Date.parse(endsAt) - now.getTime()) / MINUTE_MS),
  );
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/**
 * The close day's word when the window closes today or tomorrow (the app clock's day — the
 * viewer's zone, else the organization's), else `null`: the line then names the date.
 */
function closeDayKey(clock: AppClock, endsAt: string, now: Date) {
  const reading = civilDayReading(clock.dayOf(now.toISOString()), clock.dayOf(endsAt));
  if (reading === 'today') return INBOX_KEYS.composer.today;
  if (reading === 'tomorrow') return INBOX_KEYS.composer.tomorrow;
  return null;
}

/**
 * The reply-window line over the composer; its tooltip explains the rule. It tells the window
 * the server's `ends_at` closes ({@link replyWindowOf}, Round 2 #21): the close day (today,
 * tomorrow or the date), "24h from their last message" — or "7 days from their message from your
 * ad" for a chat from an ad — and how long ago that message came.
 */
function ReplyWindowLine({
  closed,
  conversation,
  now,
}: {
  closed: boolean;
  conversation: Conversation;
  now: Date;
}) {
  const { t } = useTranslation(INBOX_NS);
  const { formatNumber } = useLocaleFormat();
  const clock = useAppClock();
  const endsAt = conversation.window.ends_at;
  const replyWindow = endsAt
    ? replyWindowOf({
        endsAt,
        kind: conversation.window.kind,
        lastMessage: conversation.last_message,
        now: now.getTime(),
      })
    : null;
  const ad = replyWindow?.kind === 'ad';
  // "23h 52m left · closes tomorrow 7:09 am · 24h from their last message (8m ago)"; from an ad:
  // "167h 44m left · closes 26 Dec 12:51 pm · 7 days from their message from your ad (Just now)".
  let openText = '';
  if (endsAt && replyWindow) {
    const dayKey = closeDayKey(clock, endsAt, now);
    openText = t(
      ad ? INBOX_KEYS.composer.windowOpenAd : INBOX_KEYS.composer.windowOpenLong,
      {
        time: timeLeft(endsAt, now),
        day: dayKey ? t(dayKey) : clock.date(clock.dayOf(endsAt)),
        clock: clock.time(endsAt),
        ago: formatAgo(
          new Date(replyWindow.startedAt).toISOString(),
          formatNumber,
          now.getTime(),
        ),
      },
    );
  }
  // The app root mounts no TooltipProvider — each surface brings its own.
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            // Closed: bold ink text with the lock — in the design's tinted notice box on
            // phones, plain (no fill) over the desktop composer.
            className={cn(
              'text-caption mb-2 flex max-w-full cursor-help items-center gap-1.5 text-start font-semibold',
              closed
                ? 'bg-muted text-foreground w-full gap-2.5 rounded-xl px-3 py-2.5 md:gap-1.5 md:bg-transparent md:px-0 md:py-0'
                : 'text-success w-fit',
            )}
          >
            {closed ? (
              <Lock className="size-3.5" aria-hidden />
            ) : (
              <Clock className="size-3.5" aria-hidden />
            )}
            <span>{closed ? t(INBOX_KEYS.composer.windowClosed) : openText}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-72">
          {t(ad ? INBOX_KEYS.composer.windowTipAd : INBOX_KEYS.composer.windowTip)}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/**
 * The "File" picker's types: every message-media type that is not a picture (voice notes, pdfs;
 * `video/mp4` is Meta's mp4 audio, so it is not offered as a video).
 */
const ATTACH_FILE_TYPES = Object.keys(MESSAGE_MEDIA_MAX_BYTES_BY_TYPE)
  .filter((type) => !type.startsWith('image/') && type !== 'video/mp4')
  .join(',');

/**
 * The paperclip and its menu (inbox.md › Popups › Attach): "Photo" or "File" opens the
 * device's picker, and the pick is uploaded and sent. Only what Instagram takes is offered —
 * png or jpeg pictures, voice notes and pdfs, each within its size cap; anything else is said
 * in a toast and not sent. Closed with the reply window.
 */
function AttachMenu({
  conversation,
  disabled,
}: {
  conversation: Conversation;
  disabled: boolean;
}) {
  const { t } = useTranslation(INBOX_NS);
  const send = useSendReply(conversation);
  const mediaInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const { formatNumber } = useLocaleFormat();
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const problem = messageMediaProblem(file);
    if (problem?.reason === 'type') {
      notify.error(t(INBOX_KEYS.attach.wrongType));
      return;
    }
    if (problem?.reason === 'size') {
      notify.error(
        t(INBOX_KEYS.attach.tooLarge, {
          size: formatNumber(problem.maxBytes / (1024 * 1024)),
        }),
      );
      return;
    }
    guardUnsentWork(send.mutateAsync({ file, pendingId: newPendingReplyId() }));
  };
  return (
    <>
      <input
        ref={mediaInput}
        type="file"
        accept={MESSAGE_IMAGE_CONTENT_TYPES.join(',')}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        data-testid={INBOX_TEST_IDS.attachMediaInput}
        onChange={pick}
      />
      <input
        ref={fileInput}
        type="file"
        accept={ATTACH_FILE_TYPES}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        data-testid={INBOX_TEST_IDS.attachFileInput}
        onChange={pick}
      />
      <DropdownMenu>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-lg"
                  disabled={disabled}
                  isLoading={send.isPending}
                  aria-label={t(INBOX_KEYS.attach.label)}
                  data-testid={INBOX_TEST_IDS.attach}
                  className="size-11.5 flex-none"
                >
                  {send.isPending ? null : <Paperclip className="size-4.5" aria-hidden />}
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>{t(INBOX_KEYS.attach.tooltip)}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <DropdownMenuContent
          side="top"
          align="start"
          aria-label={t(INBOX_KEYS.attach.menu)}
          className="z-[60] min-w-44 rounded-2xl p-1.5"
        >
          <DropdownMenuItem
            data-testid={INBOX_TEST_IDS.attachMedia}
            className="min-h-9 rounded-xl"
            onSelect={() => mediaInput.current?.click()}
          >
            <ImageIcon aria-hidden />
            {t(INBOX_KEYS.attach.media)}
          </DropdownMenuItem>
          <DropdownMenuItem
            data-testid={INBOX_TEST_IDS.attachFile}
            className="min-h-9 rounded-xl"
            onSelect={() => fileInput.current?.click()}
          >
            <FileIcon aria-hidden />
            {t(INBOX_KEYS.attach.file)}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

/** How close the reply is to magnozy-be's limit: near it, nearly at it, or over it. */
type RoomTone = 'near' | 'low' | 'over';

// Warning is a pastel fill + ink pair in the look, so its single-colour use is the ink.
const ROOM_TONE_CLASS: Record<RoomTone, string> = {
  near: 'text-muted-foreground',
  low: 'text-warning-foreground',
  over: 'text-destructive',
};

function roomTone(bytesLeft: number): RoomTone {
  if (bytesLeft < 0) return 'over';
  if (bytesLeft <= COMPOSER_ROOM_LOW_BYTES) return 'low';
  return 'near';
}

/**
 * The room left in the reply (D8), counted in UTF-8 bytes like magnozy-be but never called
 * that: silent until 100 or fewer remain, then "40 left" (the warning tone from 20), and
 * "Too long — shorten it to send" once the reply is over the limit. The field points at the
 * visible line, which is not live: near the limit every keystroke changes it. A hidden polite
 * twin says it once typing pauses for a second, so a screen reader hears it without losing
 * its place or a queue of counts.
 */
function RoomLeft({ id, bytesLeft }: { id: string; bytesLeft: number }) {
  const { t } = useTranslation(INBOX_NS);
  const { formatNumber } = useLocaleFormat();
  const tone = roomTone(bytesLeft);
  let text = '';
  if (tone === 'over') text = t(INBOX_KEYS.composer.tooLong);
  else if (bytesLeft <= COMPOSER_ROOM_LEFT_FROM_BYTES) {
    text = t(INBOX_KEYS.composer.roomLeft, { left: formatNumber(bytesLeft) });
  }
  const announced = useDebouncedValue(text, COMPOSER_ROOM_ANNOUNCE_MS);
  return (
    <>
      <p
        id={id}
        data-testid={INBOX_TEST_IDS.roomLeft}
        data-tone={text ? tone : undefined}
        className={cn(
          'text-caption text-end font-semibold not-empty:mt-1.5',
          ROOM_TONE_CLASS[tone],
        )}
      >
        {text}
      </p>
      <output
        aria-live="polite"
        className="sr-only"
        data-testid={INBOX_TEST_IDS.roomLeftLive}
      >
        {announced}
      </output>
    </>
  );
}

/** The blank line between refused texts put back together (lane 12 D17). */
const REFUSED_TEXTS_SEPARATOR = '\n\n';

/** What the composer last put back: the refused replies, and the text they joined into. */
interface RestoredReplies {
  replies: RefusedReply[];
  text: string;
}

/**
 * Puts a chat's refused replies back in its box (#59, lane 12 #3): at once while the chat is
 * open, when its composer opens again, and the moment its box is empty again (a box holding only
 * spaces, line breaks or invisible characters counts as empty, and gives way) — every one of
 * them, joined by a blank line in the order they were typed. While the member has typed
 * something else they wait, never overwriting it; a box that still holds exactly what the last
 * restore put there takes the new one in, in its place.
 */
function useRestoreRefusedReplies({
  conversationId,
  form,
  isEmpty,
}: {
  conversationId: string;
  form: UseFormReturn<ReplyForm>;
  isEmpty: boolean;
}) {
  const restored = useRef<RestoredReplies | null>(null);
  const restore = useCallback(() => {
    const current = form.getValues('text');
    const previous = restored.current;
    const untouched = previous !== null && current === previous.text;
    // A box the member typed in keeps what they typed: the texts wait.
    const isFree = isBlankText(current) || untouched;
    if (!isFree) return;
    const taken = takeRefusedReplies(conversationId);
    if (taken.length === 0) return;
    const replies = untouched ? inPressOrder([...previous.replies, ...taken]) : taken;
    const text = replies.map((reply) => reply.text).join(REFUSED_TEXTS_SEPARATOR);
    restored.current = { replies, text };
    resetFormInPlace(form, { text });
  }, [conversationId, form]);
  useEffect(() => subscribeRefusedReplies(restore), [restore]);
  useEffect(() => {
    if (isEmpty) restore();
  }, [isEmpty, restore]);
}

/**
 * The composer (inbox.md › Footer): the 24-hour reply-window line, then the
 * paperclip, the reply and Send. Enter sends, Shift+Enter breaks the line; the field grows to
 * 140px (D37) and then scrolls, and a long link or word wraps inside it (D10). The reply is
 * counted like magnozy-be counts it — UTF-8 bytes, 1,000 at most (D8): the room left shows near
 * the limit, and over it (or blank, D9) Send is held back with the reason. A closed window
 * disables it (dimmed, grey); a Viewer gets a read-only note instead. `now` is the page's clock,
 * the same one the log's Retry reads, so the window closes for both on the same tick (D33).
 */
export function Composer({
  conversation,
  now,
}: {
  conversation: Conversation;
  /** The conversation page's minute clock (`useNow`): one reading of the window for Send and Retry. */
  now: Date;
}) {
  const { t } = useTranslation(INBOX_NS);
  const canWrite = useCan({ permission: 'contact:update' });
  const organizationId = useOrganizationId();
  const workspace =
    useMyOrganizationSummaries().data?.find((org) => org.id === organizationId)?.name ??
    '';
  const send = useSendReply(conversation);
  const handle = displayHandle(conversation);
  const form = useForm<ReplyForm>({
    resolver: zodResolver(replyFormSchema),
    defaultValues: { text: '' },
  });
  const draft = useWatch({ control: form.control, name: 'text' });
  // A blank draft (only spaces, line breaks or invisible characters) counts as empty — for the
  // refused texts coming back, and for Send, which holds it as blank, never as too long.
  const blank = isBlankText(draft);
  // Every refused reply's text comes back to its own chat (#59, lane 12 #3).
  useRestoreRefusedReplies({ conversationId: conversation.id, form, isEmpty: blank });
  // A role that lost a permission drops what was read under it, this chat too, and the box closes
  // while the chat is read again: what was typed comes back with it. A chat the member left
  // themselves is still in the cache, and keeps no draft (D21).
  const queryClient = useQueryClient();
  useEffect(
    () => () => {
      const text = form.getValues('text');
      const chatKey = inboxQueryKeys.conversation(organizationId, conversation.id);
      const chat = queryClient.getQueryState(chatKey);
      const wasDropped = chat !== undefined && chat.data === undefined;
      if (wasDropped && !isBlankText(text)) {
        keepRefusedReply({
          conversationId: conversation.id,
          text,
          order: nextSendOrder(),
        });
      }
    },
    [conversation.id, form, organizationId, queryClient],
  );
  const roomLeftId = useId();
  const closed = isReplyWindowClosed({ window: conversation.window, now: now.getTime() });

  if (!canWrite) {
    return (
      <div
        data-slot="composer"
        className="border-border bg-card text-muted-foreground flex flex-none items-center gap-2 border-t px-4 py-3 text-sm"
      >
        <Eye className="size-4 flex-none" aria-hidden />
        <span>{t(INBOX_KEYS.composer.viewer, { workspace })}</span>
      </div>
    );
  }

  const submit = form.handleSubmit(
    async ({ text }) => {
      if (closed) {
        notify.info(t(INBOX_KEYS.toast.closed));
        return;
      }
      // The bubble shows at once and the field clears for the next message; a request
      // refused outright puts the text back in this chat's box (`refused-replies.ts`), even
      // when the member opened another chat meanwhile.
      resetFormInPlace(form, { text: '' });
      const order = nextSendOrder();
      const sending = send.mutateAsync({ text, pendingId: newPendingReplyId() });
      guardUnsentWork(sending);
      sending.catch(() =>
        keepRefusedReply({ conversationId: conversation.id, text, order }),
      );
    },
    (errors) => {
      const overLimit = errors.text?.message === INBOX_KEYS.composer.tooLong;
      notify.info(t(overLimit ? INBOX_KEYS.composer.tooLong : INBOX_KEYS.toast.empty));
      form.setFocus('text');
    },
  );

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  // A blank draft is held as blank, never as too long: 400 zero-width spaces fill the bytes
  // but Send says "write a message first", so the room line stays at the full limit rather
  // than saying it is over.
  const bytesLeft = blank
    ? REPLY_MAX_BYTES
    : REPLY_MAX_BYTES - utf8ByteLength(draft.trim());
  const tooLong = bytesLeft < 0;
  const held = blank || tooLong;
  const placeholder = t(
    closed ? INBOX_KEYS.composer.placeholderClosed : INBOX_KEYS.composer.placeholder,
    { handle },
  );
  return (
    <form
      data-slot="composer"
      onSubmit={(event) => void submit(event)}
      className="border-border bg-card flex-none border-t px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
    >
      <ReplyWindowLine closed={closed} conversation={conversation} now={now} />
      <div
        data-closed={closed || undefined}
        className="flex items-end gap-2 data-closed:opacity-50 data-closed:grayscale"
      >
        <AttachMenu conversation={conversation} disabled={closed} />
        <Textarea
          {...form.register('text')}
          rows={2}
          disabled={closed}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-invalid={tooLong || undefined}
          aria-describedby={roomLeftId}
          data-testid={INBOX_TEST_IDS.composer}
          // `min-w-0` + wrap anywhere: a long link or word wraps here instead of widening
          // the field past its column (#54, D10).
          className={cn(
            'min-h-11.5 min-w-0 flex-1 resize-none rounded-xl text-base wrap-anywhere md:min-h-15.5 md:resize-y',
            COMPOSER_MAX_HEIGHT_CLASS,
          )}
        />
        <Button
          type="submit"
          disabled={closed}
          aria-disabled={held || undefined}
          data-testid={INBOX_TEST_IDS.send}
          className={cn(
            'min-h-11.5 gap-1.5 rounded-xl max-md:size-11.5 max-md:px-0',
            held && 'bg-muted text-muted-foreground hover:bg-muted cursor-not-allowed',
          )}
        >
          <Send className="size-4" aria-hidden />
          <span className="max-md:sr-only">{t(INBOX_KEYS.composer.send)}</span>
        </Button>
      </div>
      <RoomLeft id={roomLeftId} bytesLeft={bytesLeft} />
    </form>
  );
}
