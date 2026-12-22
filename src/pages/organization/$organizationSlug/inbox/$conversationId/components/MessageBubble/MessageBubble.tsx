import { type ReactNode, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  AlertCircle,
  Check,
  CircleHelp,
  Clock,
  Eye,
  FileIcon,
  Heart,
  Megaphone,
  Mic,
  Smartphone,
  User,
  Zap,
} from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import type { Message } from '../../../shared/inbox-contracts.ts';
import { replyFailureLine, replyFailureOf } from '../../../shared/reply-failure.ts';
import { MessageMedia } from '../MessageMedia/index.ts';

/**
 * The bubble's paint, as the automation builder's phone preview draws a DM (`DmBubbles`):
 * the contact in Instagram's grey on the start side, everything the account sends in the
 * preview's purple on the end side — whoever sent it (teammate, automation, broadcast, the app).
 */
const BUBBLE_INCOMING = 'bg-muted text-foreground';
const BUBBLE_OUTGOING = 'bg-brand-mark-strong/70 text-primary-foreground';

/** The bubble's corners: a run of messages from one side tucks the joined corners in. */
function corners({
  incoming,
  joinsPrevious,
  joinsNext,
}: {
  incoming: boolean;
  joinsPrevious: boolean;
  joinsNext: boolean;
}): string {
  if (incoming) {
    return cn(
      'rounded-2xl',
      joinsPrevious && 'rounded-ss-md',
      joinsNext && 'rounded-es-md',
    );
  }
  return cn(
    'rounded-2xl',
    joinsPrevious && 'rounded-se-md',
    joinsNext && 'rounded-ee-md',
  );
}

/** The title over an outgoing run: who or what sent it (our label on Instagram's look). */
function Caption({ message }: { message: Message }) {
  const { t } = useTranslation(INBOX_NS);
  const line = (() => {
    switch (message.sender_type) {
      case 'team_member':
        return {
          icon: <User aria-hidden />,
          text: message.sent_by?.name
            ? t(INBOX_KEYS.message.sentBy, { name: message.sent_by.name })
            : t(INBOX_KEYS.message.sentByTeam),
        };
      case 'automation':
        return {
          icon: <Zap aria-hidden />,
          // No name from magnozy-be: say what sent it, without a dangling colon.
          text: message.automation?.name
            ? t(INBOX_KEYS.message.automation, { name: message.automation.name })
            : t(INBOX_KEYS.message.automationUnnamed),
        };
      case 'broadcast':
        return {
          icon: <Megaphone aria-hidden />,
          text: message.broadcast?.name
            ? t(INBOX_KEYS.message.broadcast, { name: message.broadcast.name })
            : t(INBOX_KEYS.message.broadcastUnnamed),
        };
      case 'instagram_app':
        return { icon: <Smartphone aria-hidden />, text: t(INBOX_KEYS.message.app) };
      default:
        return null;
    }
  })();
  if (!line) return null;
  return (
    <span className="text-muted-foreground flex items-center gap-1 px-1 text-[0.6875rem] font-semibold [&_svg]:size-3">
      {line.icon}
      <span>{line.text}</span>
    </span>
  );
}

/** The context line some kinds carry above the bubble, as Instagram writes it. */
const CONTEXT_KEYS: Partial<Record<string, string>> = {
  story_reply: INBOX_KEYS.message.storyReply,
  story_mention: INBOX_KEYS.message.storyMention,
  shared_post: INBOX_KEYS.message.sharedPost,
  referral: INBOX_KEYS.message.referral,
};

/** The tap's context line by where it was tapped. */
const TAP_KEYS = {
  button: INBOX_KEYS.message.tapButton,
  quick_reply: INBOX_KEYS.message.tapQuickReply,
  starter: INBOX_KEYS.message.tapStarter,
} as const;

/**
 * The room above the first sent button or quick reply when the reactions hang just over it: the
 * badge reaches 12px under its bubble (`-bottom-3`), the column's gap is 4px — 8px more clears it.
 */
const BELOW_BADGE_ROOM = 'mt-2';

/** Kinds whose picture shows as a story frame (tall) rather than a photo. */
const STORY_KINDS = new Set(['story_reply', 'story_mention']);

/** One file of a message, as magnozy-be lists it. */
type MessageAttachment = Message['attachments'][number];

/** The attachment types drawn as a picture: a photo or a video (a grid tile when several). */
const VISUAL_ATTACHMENT_TYPES = new Set(['image', 'video']);

/** The attachment types drawn as a tile in the bubble's paint: a voice message or a file. */
const FILE_ATTACHMENT_TYPES = new Set(['audio', 'file']);

/** Whether `Attachment` draws this file: a photo, video, voice or file — not a type it does not know. */
function isDrawnFile(attachment: MessageAttachment): boolean {
  return (
    VISUAL_ATTACHMENT_TYPES.has(attachment.type) ||
    FILE_ATTACHMENT_TYPES.has(attachment.type)
  );
}

/**
 * The story a story reply or mention draws as its tall frame: its first file, when magnozy-be
 * stored the story there (the file's type is the message's kind — C4); `null` otherwise. A reply
 * whose story link was unusable, or one stored before C4, carries only her own files, and the
 * first of them is hers, not the story (D35).
 */
function storyFrameOf(message: Message): MessageAttachment | null {
  const [first] = message.attachments;
  if (!(first && STORY_KINDS.has(message.kind))) return null;
  return first.type === message.kind ? first : null;
}

/**
 * Whether `Attachment` draws anything for this message: a shared post, a story frame, or at
 * least one photo, video, voice or file — not only types it does not know. The reaction badge
 * sits on the attachment only when one is drawn (lane 12 #4).
 */
function drawsAttachment(message: Message): boolean {
  if (message.attachments.length === 0) return false;
  if (message.kind === 'shared_post' || storyFrameOf(message)) return true;
  return message.attachments.some(isDrawnFile);
}

/** A voice message or a file, as a tile in the bubble's paint; nothing for another type. */
function FileTile({ type, paint }: { type: string; paint: string }) {
  const { t } = useTranslation(INBOX_NS);
  const tile = {
    audio: { icon: <Mic aria-hidden />, label: t(INBOX_KEYS.message.audio) },
    file: { icon: <FileIcon aria-hidden />, label: t(INBOX_KEYS.message.file) },
  }[type as 'audio' | 'file'];
  if (!tile) return null;
  return (
    <span
      className={cn(
        'flex items-center gap-2 rounded-2xl px-3 py-2 text-[0.8125rem] font-semibold [&_svg]:size-4',
        paint,
      )}
    >
      {tile.icon}
      {tile.label}
    </span>
  );
}

/** A key per file: its place and its link (a message's files never reorder). */
function fileKey(attachment: MessageAttachment, index: number): string {
  return `${index}:${attachment.url ?? ''}`;
}

/**
 * Two or more photos and videos: a 2-column grid of square tiles (3 → 2 + 1), one labelled group
 * ("Photos and videos (4)"), each tile named by its place ("Photo or video 2 of 4") and opening
 * its larger view beside the whole grid.
 */
function MediaGrid({ visuals }: { visuals: readonly MessageAttachment[] }) {
  const { t } = useTranslation(INBOX_NS);
  const grid = useRef<HTMLFieldSetElement>(null);
  const count = visuals.length;
  return (
    <fieldset
      ref={grid}
      aria-label={t(INBOX_KEYS.message.mediaGroup, { count })}
      data-testid={INBOX_TEST_IDS.mediaGrid}
      className="grid min-w-0 grid-cols-2 gap-1"
    >
      {visuals.map((attachment, index) => (
        <MessageMedia
          key={fileKey(attachment, index)}
          type={attachment.type}
          url={attachment.url}
          shape="tile"
          label={t(INBOX_KEYS.message.mediaOf, { position: index + 1, count })}
          previewClearOf={grid}
        />
      ))}
    </fieldset>
  );
}

/**
 * Every file of a message with several it can draw (lane 12 #5): two or more photos and videos
 * as a grid of square tiles, as wide as a single photo, each keeping its own larger view (the
 * hover preview) and play — one alone draws as the single photo; its voice messages and files
 * each a tile under them.
 */
function AttachmentGroup({
  drawn,
  paint,
}: {
  drawn: readonly MessageAttachment[];
  paint: string;
}) {
  const visuals = drawn.filter((attachment) =>
    VISUAL_ATTACHMENT_TYPES.has(attachment.type),
  );
  const files = drawn.filter((attachment) => FILE_ATTACHMENT_TYPES.has(attachment.type));
  const [onlyVisual] = visuals;
  return (
    <span data-slot="message-attachments" className="flex w-60 max-w-full flex-col gap-1">
      {visuals.length > 1 ? <MediaGrid visuals={visuals} /> : null}
      {visuals.length === 1 && onlyVisual ? (
        <MessageMedia type={onlyVisual.type} url={onlyVisual.url} shape="photo" />
      ) : null}
      {files.map((attachment, index) => (
        <FileTile key={fileKey(attachment, index)} type={attachment.type} paint={paint} />
      ))}
    </span>
  );
}

/**
 * The files `Attachment` draws as they are, not as a story or a post: one photo or video, one
 * voice or file tile, or every one of several (`AttachmentGroup`); nothing when none is drawn.
 */
function DrawnFiles({
  attachments,
  paint,
}: {
  attachments: readonly MessageAttachment[];
  paint: string;
}) {
  const drawn = attachments.filter(isDrawnFile);
  const [only] = drawn;
  if (!only) return null;
  if (drawn.length > 1) return <AttachmentGroup drawn={drawn} paint={paint} />;
  if (VISUAL_ATTACHMENT_TYPES.has(only.type)) {
    return <MessageMedia type={only.type} url={only.url} shape="photo" />;
  }
  return <FileTile type={only.type} paint={paint} />;
}

/**
 * What the message carries, drawn as Instagram draws it in a DM: her photo or video, the story
 * she answered or mentioned you in (a tall frame), the post or reel she shared (a card with its
 * caption) — each with a hover preview, videos playing — else a voice or file tile in the
 * bubble's paint. Several files draw every one of them (`AttachmentGroup`, lane 12 #5). A shared
 * post keeps its one card; a story keeps its frame (`storyFrameOf` — magnozy-be stores the story
 * she answered first) and draws the files she sent with her reply under it; a story reply with no
 * story stored draws her files as any message does.
 */
function Attachment({ message, paint }: { message: Message; paint: string }) {
  const first = message.attachments[0];
  if (!(first && drawsAttachment(message))) return null;
  if (message.kind === 'shared_post') {
    return (
      <span
        data-slot="shared-post"
        className="bg-card border-border flex w-60 max-w-full flex-col overflow-hidden rounded-2xl border"
      >
        <MessageMedia
          type={first.type}
          url={first.url}
          shape="post"
          caption={first.caption}
        />
        {first.caption ? (
          <span className="px-3 py-2">
            <span
              dir="auto"
              className="line-clamp-2 text-[0.8125rem] leading-snug wrap-anywhere"
            >
              {first.caption}
            </span>
          </span>
        ) : null}
      </span>
    );
  }
  const frame = storyFrameOf(message);
  if (frame) {
    const story = <MessageMedia type={frame.type} url={frame.url} shape="story" />;
    const own = message.attachments.slice(1);
    if (!own.some(isDrawnFile)) return story;
    return (
      <span data-slot="story-with-files" className="flex max-w-full flex-col gap-1">
        {story}
        <DrawnFiles attachments={own} paint={paint} />
      </span>
    );
  }
  return <DrawnFiles attachments={message.attachments} paint={paint} />;
}

/**
 * Keys for sent titles, which may repeat: the title, with how many times it came before
 * (`Shop`, `Shop#1`) — stable, since what was sent never reorders.
 */
function keyedTitles(
  items: readonly { title: string }[],
): { key: string; title: string }[] {
  const seen = new Map<string, number>();
  return items.map(({ title }) => {
    const count = seen.get(title) ?? 0;
    seen.set(title, count + 1);
    return { key: count === 0 ? title : `${title}#${count}`, title };
  });
}

/**
 * What the account sent beyond the text (`sent_content`), as the phone preview draws it: each
 * button a full-width outlined row under the bubble, quick replies as pills.
 */
function SentContent({
  message,
  belowBadge,
}: {
  message: Message;
  /** The reactions hang under what is just above: room first, so they cover no button. */
  belowBadge: boolean;
}) {
  const content = message.sent_content;
  if (!content) return null;
  const buttons = content.buttons ?? [];
  const quickReplies = content.quick_replies ?? [];
  if (buttons.length === 0 && quickReplies.length === 0) return null;
  return (
    <>
      {keyedTitles(buttons).map((button, index) => (
        <span
          key={button.key}
          data-slot="chat-button"
          className={cn(
            'bg-background w-full rounded-lg border px-3 py-1.5 text-center text-[0.8125rem] font-semibold',
            belowBadge && index === 0 && BELOW_BADGE_ROOM,
          )}
        >
          {button.title}
        </span>
      ))}
      {quickReplies.length > 0 ? (
        <span
          className={cn(
            'flex flex-wrap justify-end gap-1.5',
            belowBadge && buttons.length === 0 && BELOW_BADGE_ROOM,
          )}
        >
          {keyedTitles(quickReplies).map((reply) => (
            <span
              key={reply.key}
              data-slot="pill"
              className="border-brand-mark-strong/50 text-foreground rounded-full border px-3 py-1 text-[0.75rem] font-semibold"
            >
              {reply.title}
            </span>
          ))}
        </span>
      ) : null}
    </>
  );
}

/** The short line a quoted message shows: its text, else what it carried. */
function quotedText({
  quoted,
  t,
}: {
  quoted: Message | null | undefined;
  t: (key: string) => string;
}): string {
  if (!quoted) return t(INBOX_KEYS.message.quotedMissing);
  if (quoted.is_unsent) return t(INBOX_KEYS.message.removed);
  if (quoted.text) return quoted.text;
  if (quoted.tap?.title) return quoted.tap.title;
  const first = quoted.attachments[0];
  if (first?.type === 'audio') return t(INBOX_KEYS.message.audio);
  if (first?.type === 'file') return t(INBOX_KEYS.message.file);
  return t(INBOX_KEYS.message.media);
}

/**
 * The message this one answers, as Instagram draws a swipe-reply: "Replied to you" and the
 * quoted message as a faded bubble above, with a bar on the side it hangs from.
 */
function QuotedReply({
  quoted,
  incoming,
}: {
  quoted: Message | null | undefined;
  incoming: boolean;
}) {
  const { t } = useTranslation(INBOX_NS);
  return (
    <>
      <span className="text-muted-foreground px-1 text-[0.6875rem]">
        {t(incoming ? INBOX_KEYS.message.repliedToYou : INBOX_KEYS.message.youReplied)}
      </span>
      <span
        data-slot="quoted-reply"
        className={cn(
          'flex max-w-full items-stretch gap-1.5',
          !incoming && 'flex-row-reverse',
        )}
      >
        <span
          aria-hidden
          data-slot="pill"
          className="bg-border w-0.5 flex-none rounded-full"
        />
        <span
          dir="auto"
          className="bg-muted/70 text-muted-foreground line-clamp-2 rounded-2xl px-3 py-1.5 text-[0.8125rem] leading-snug wrap-anywhere"
        >
          {quotedText({ quoted, t })}
        </span>
      </span>
    </>
  );
}

/**
 * A failed reply's status: "Maybe sent" (Meta never confirmed it, so its Retry asks first — #2),
 * or "Not sent · <why>" from its `failure_reason` (#7); Retry only where sending it again can
 * help — not for the person or a message Instagram refuses, and only while her reply window is
 * open (magnozy-be's retry checks it).
 */
function FailedStatus({
  message,
  handle,
  isWindowOpen,
  onRetry,
  retrying,
}: {
  message: Message;
  handle: string;
  isWindowOpen: boolean;
  onRetry: (message: Message) => void;
  retrying: boolean;
}) {
  const { t } = useTranslation(INBOX_NS);
  const { group, canRetry } = replyFailureOf({
    reason: message.failure_reason,
    isWindowOpen,
  });
  return (
    <>
      {group === 'maybe' ? (
        <span className="text-warning-foreground flex items-center gap-1 font-semibold">
          <CircleHelp className="size-3" aria-hidden />
          {t(INBOX_KEYS.message.maybeSent)}
        </span>
      ) : (
        <span className="text-destructive flex min-w-0 flex-wrap items-center gap-x-1 font-semibold">
          <AlertCircle className="size-3 flex-none" aria-hidden />
          {t(INBOX_KEYS.message.failed)}
          {group ? (
            <>
              <span aria-hidden>·</span>
              <span
                data-testid={INBOX_TEST_IDS.failureReason}
                className="min-w-0 font-normal wrap-anywhere"
              >
                {replyFailureLine({ group, name: handle, t })}
              </span>
            </>
          ) : null}
        </span>
      )}
      {canRetry ? (
        <Button
          type="button"
          variant="danger"
          size="xs"
          onClick={() => onRetry(message)}
          isLoading={retrying}
          data-testid={INBOX_TEST_IDS.retry}
        >
          {t(INBOX_KEYS.message.retry)}
        </Button>
      ) : null}
    </>
  );
}

/** A team reply's status line: Sending… / the failure (`FailedStatus`) / Seen / Sent (the last one only). */
function Status({
  message,
  handle,
  isWindowOpen,
  isLastSeen,
  isNewest,
  onRetry,
  retrying,
}: {
  message: Message;
  handle: string;
  isWindowOpen: boolean;
  isLastSeen: boolean;
  isNewest: boolean;
  onRetry: (message: Message) => void;
  retrying: boolean;
}) {
  const { t } = useTranslation(INBOX_NS);
  // "Seen" sits under the newest seen outgoing message, whoever sent it (as on Instagram).
  if (isLastSeen && message.seen_at && message.send_status !== 'failed') {
    return (
      <span className="flex items-center gap-1 font-semibold">
        <Eye className="size-3" aria-hidden />
        {t(INBOX_KEYS.message.seen)}
      </span>
    );
  }
  if (message.sender_type !== 'team_member' || !message.send_status) return null;
  if (message.send_status === 'failed') {
    return (
      <FailedStatus
        message={message}
        handle={handle}
        isWindowOpen={isWindowOpen}
        onRetry={onRetry}
        retrying={retrying}
      />
    );
  }
  if (message.send_status === 'sending') {
    return (
      <span className="flex items-center gap-1 font-semibold">
        <Clock className="size-3" aria-hidden />
        {t(INBOX_KEYS.message.sending)}
      </span>
    );
  }
  // Instagram marks only the newest of your messages; older "Sent" lines are noise.
  if (!isNewest) return null;
  return (
    <span className="flex items-center gap-1 font-semibold">
      <Check className="size-3" aria-hidden />
      {t(INBOX_KEYS.message.sent)}
    </span>
  );
}

/** The heart the team gives one of her messages (`love` on the wire). */
const TEAM_HEART = '❤️';

/** Who reacted to a message: her emoji (`reaction`, contract C2) and the team's own heart. */
interface Reactions {
  theirs: string | null;
  ours: string | null;
}

/** A message's reactions: hers from magnozy-be, ours from this session's heart. */
function reactionsOf({
  message,
  loved,
}: {
  message: Message;
  loved: boolean;
}): Reactions {
  return { theirs: message.reaction?.emoji ?? null, ours: loved ? TEAM_HEART : null };
}

/** Whether anyone reacted. */
function hasReactions(reactions: Reactions): boolean {
  return reactions.theirs !== null || reactions.ours !== null;
}

/**
 * Where the reactions hang (lane 12 #4): on the text bubble; with no text, on the picture or
 * file `Attachment` draws; nowhere on a removed message or one with nothing drawn — so a badge
 * never floats over nothing, and room is kept under the message only when one shows.
 */
function badgePlaceOf({
  message,
  text,
  reactions,
}: {
  message: Message;
  text: string | null;
  reactions: Reactions;
}): 'bubble' | 'attachment' | null {
  if (!hasReactions(reactions) || message.is_unsent) return null;
  if (text) return 'bubble';
  return drawsAttachment(message) ? 'attachment' : null;
}

/** One reaction's pill: its emoji, and who gave it for screen readers. */
function ReactionPill({
  emoji,
  label,
  testId,
}: {
  emoji: string;
  label: string;
  testId: string;
}) {
  return (
    <span
      data-slot="pill"
      data-testid={testId}
      className="bg-background border-border rounded-full border px-1 text-[0.6875rem] leading-4.5 shadow-xs"
    >
      <span aria-hidden>{emoji}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/**
 * The reactions under a message — hers (`reaction`, contract C2) and the team's heart, side by
 * side, each saying who reacted ("@sunny reacted 😂", "You reacted ❤️") — on its text bubble, or
 * on its picture or file when it has no text (lane 12 #4). The message keeps room under it, so
 * the badge never covers the "Seen" / "Sent" line.
 */
function ReactionBadge({
  reactions,
  name,
  incoming,
}: {
  reactions: Reactions;
  name: string;
  incoming: boolean;
}) {
  const { t } = useTranslation(INBOX_NS);
  return (
    <span
      data-testid={INBOX_TEST_IDS.reaction}
      className={cn('absolute -bottom-3 flex gap-0.5', incoming ? 'end-2' : 'start-2')}
    >
      {reactions.theirs ? (
        <ReactionPill
          emoji={reactions.theirs}
          label={t(INBOX_KEYS.message.reactedBy, { name, emoji: reactions.theirs })}
          testId={INBOX_TEST_IDS.reactionTheirs}
        />
      ) : null}
      {reactions.ours ? (
        <ReactionPill
          emoji={reactions.ours}
          label={t(INBOX_KEYS.message.reactedByYou, { emoji: reactions.ours })}
          testId={INBOX_TEST_IDS.reactionOurs}
        />
      ) : null}
    </span>
  );
}

/** What a message shows: "Message removed", or its picture, its bubble and the buttons it sent. */
function MessageBody({
  message,
  text,
  reactions,
  badgePlace,
  name,
  sentAt,
  joinsPrevious,
  joinsNext,
}: {
  message: Message;
  text: string | null;
  reactions: Reactions;
  /** Where the reactions hang: `badgePlaceOf`. */
  badgePlace: 'bubble' | 'attachment' | null;
  /** The chat's handle: her reaction's label names her. */
  name: string;
  sentAt: string;
  joinsPrevious: boolean;
  joinsNext: boolean;
}) {
  const { t } = useTranslation(INBOX_NS);
  const incoming = message.sender_type === 'contact';
  const paint = incoming ? BUBBLE_INCOMING : BUBBLE_OUTGOING;
  const failed = message.send_status === 'failed';
  if (message.is_unsent) {
    return (
      <span className="text-muted-foreground px-1 text-[0.8125rem] italic">
        {t(INBOX_KEYS.message.removed)}
      </span>
    );
  }
  const badge = <ReactionBadge reactions={reactions} name={name} incoming={incoming} />;
  return (
    <>
      {badgePlace === 'attachment' ? (
        <span
          data-slot="reacted-attachment"
          className="relative flex max-w-full flex-col"
        >
          <Attachment message={message} paint={paint} />
          {badge}
        </span>
      ) : (
        <Attachment message={message} paint={paint} />
      )}
      {text ? (
        <p
          dir="auto"
          data-slot="chat-bubble"
          title={sentAt}
          className={cn(
            'relative px-3 py-2 text-sm leading-snug wrap-anywhere whitespace-pre-wrap',
            paint,
            corners({ incoming, joinsPrevious, joinsNext }),
            failed && 'opacity-60',
          )}
        >
          {text}
          {badgePlace === 'bubble' ? badge : null}
        </p>
      ) : null}
      <SentContent message={message} belowBadge={badgePlace !== null} />
    </>
  );
}

/** The heart beside one of her messages: hidden until hovered where there is hover. */
function ReactButton({
  message,
  loved,
  onReact,
}: {
  message: Message;
  loved: boolean;
  onReact: (message: Message, loved: boolean) => void;
}) {
  const { t } = useTranslation(INBOX_NS);
  return (
    <button
      type="button"
      data-slot="react-button"
      aria-pressed={loved}
      aria-label={t(loved ? INBOX_KEYS.message.unlove : INBOX_KEYS.message.love)}
      data-testid={INBOX_TEST_IDS.react}
      onClick={() => onReact(message, !loved)}
      // Hidden until the message is hovered (or the button focused or pressed) where
      // there is hover; on touch and phones always shown.
      className={cn(
        'text-muted-foreground hover:text-destructive inline-flex size-7 flex-none items-center justify-center rounded-4xl transition-opacity',
        'opacity-0 group-hover/message:opacity-100 focus-visible:opacity-100 aria-pressed:opacity-100 [@media(hover:none)]:opacity-100',
        'max-md:opacity-100',
        loved && 'text-destructive',
      )}
    >
      <Heart className={cn('size-3.5', loved && 'fill-current')} aria-hidden />
    </button>
  );
}

/** The line under a message: "Edited" and the reply's status; the time for screen readers. */
function MetaLine({
  message,
  sentAt,
  status,
  showsStatus,
}: {
  message: Message;
  sentAt: string;
  status: ReactNode;
  showsStatus: boolean;
}) {
  const { t } = useTranslation(INBOX_NS);
  const time = (
    <time dateTime={message.sent_at} className="sr-only">
      {sentAt}
    </time>
  );
  if (!showsStatus) return time;
  return (
    <span className="text-muted-foreground flex flex-wrap items-center gap-2 px-1 text-[0.6875rem]">
      {time}
      {message.is_edited ? (
        <span className="font-semibold">{t(INBOX_KEYS.message.edited)}</span>
      ) : null}
      {status}
    </span>
  );
}

/** The small line over a bubble that says what it is ("Replied to your story", "Tapped a button"). */
function ContextLine({ contextKey }: { contextKey: string | undefined }) {
  const { t } = useTranslation(INBOX_NS);
  if (!contextKey) return null;
  return (
    <span className="text-muted-foreground px-1 text-[0.6875rem]">{t(contextKey)}</span>
  );
}

/**
 * One message in the log, drawn like the automation builder's phone preview: Instagram's
 * bubbles (grey from her, purple from the account), the context line above ("Replied to your
 * story"), the picture she answered or shared, the buttons the account sent — plus our own
 * title over outgoing runs (teammate, automation, broadcast, app) and the reply's status.
 * Incoming sit at the start, outgoing at the end; the log draws the centred time lines.
 */
export function MessageBubble({
  message,
  handle,
  isWindowOpen,
  isLastSeen,
  onRetry,
  retrying,
  loved = false,
  onReact,
  joinsPrevious = false,
  joinsNext = false,
  isNewest = false,
  quoted,
}: {
  message: Message;
  /** The chat's handle (`@username`, else the full name): a "Not sent" line may name her. */
  handle: string;
  /** Her reply window is open: a failed reply's Retry can go (magnozy-be checks it first). */
  isWindowOpen: boolean;
  /** The newest seen team reply carries "Seen". */
  isLastSeen: boolean;
  onRetry: (message: Message) => void;
  retrying: boolean;
  /** The team hearted this message (this session). */
  loved?: boolean;
  /** Heart / un-heart one of her messages; absent without write access. */
  onReact?: (message: Message, loved: boolean) => void;
  /** The message before is from the same sender, close in time: no title, tucked corner. */
  joinsPrevious?: boolean;
  /** The message after is from the same sender, close in time: tucked corner. */
  joinsNext?: boolean;
  /** The newest message of the log (it alone carries a plain "Sent"). */
  isNewest?: boolean;
  /** The message this one answers, when it is in the loaded log (`reply_to_message_id`). */
  quoted?: Message | null;
}) {
  const { formatDate } = useLocaleFormat();
  const incoming = message.sender_type === 'contact';
  const tap = message.kind === 'button_tap' ? message.tap : null;
  const contextKey = tap ? TAP_KEYS[tap.source] : CONTEXT_KEYS[message.kind];
  const canReact = incoming && !message.is_unsent && onReact !== undefined;
  const text = tap ? (tap.title ?? '') : message.text;
  const reactions = reactionsOf({ message, loved });
  const badgePlace = badgePlaceOf({ message, text, reactions });
  const sentAt = formatDate(message.sent_at, { dateStyle: 'medium', timeStyle: 'short' });

  const status = (
    <Status
      message={message}
      handle={handle}
      isWindowOpen={isWindowOpen}
      isLastSeen={isLastSeen}
      isNewest={isNewest}
      onRetry={onRetry}
      retrying={retrying}
    />
  );
  return (
    <li
      data-sender={message.sender_type}
      className={cn(
        // A phone's chat width (Instagram on a 390px screen): the log reads as people see it.
        'group/message flex max-w-[min(80%,17.5rem)] flex-col gap-1',
        incoming ? 'items-start self-start' : 'items-end self-end',
        joinsPrevious ? '-mt-1.5' : 'mt-1',
      )}
    >
      {joinsPrevious ? null : <Caption message={message} />}
      <ContextLine contextKey={contextKey} />
      {message.reply_to_message_id && !message.is_unsent ? (
        <QuotedReply quoted={quoted} incoming={incoming} />
      ) : null}
      <div className={cn('flex items-center gap-1.5', !incoming && 'flex-row-reverse')}>
        <div
          className={cn(
            'flex min-w-0 flex-col gap-1',
            incoming ? 'items-start' : 'items-end',
            // Room for the reactions hanging under the message, above the "Seen" line.
            badgePlace !== null && 'pb-3',
          )}
        >
          <MessageBody
            message={message}
            text={text}
            reactions={reactions}
            badgePlace={badgePlace}
            name={handle}
            sentAt={sentAt}
            joinsPrevious={joinsPrevious}
            joinsNext={joinsNext}
          />
        </div>
        {canReact ? (
          <ReactButton message={message} loved={loved} onReact={onReact} />
        ) : null}
      </div>
      <MetaLine
        message={message}
        sentAt={sentAt}
        status={status}
        showsStatus={
          message.is_edited || (!incoming && message.send_status !== null) || isLastSeen
        }
      />
    </li>
  );
}
