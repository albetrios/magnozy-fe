import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  AlertCircle,
  Check,
  Clock,
  Eye,
  FileIcon,
  Heart,
  ImageIcon,
  Megaphone,
  Mic,
  Smartphone,
  Target,
  User,
  Zap,
} from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import type { Message } from '../../../shared/inbox-contracts.ts';

/** The bubble's paint and corner per author (inbox.md › Message kinds). */
const BUBBLE = {
  contact:
    'bg-card border-border border text-foreground rounded-2xl rounded-es-sm self-start',
  team_member: 'bg-foreground text-background rounded-2xl rounded-ee-sm self-end',
  instagram_app: 'bg-foreground text-background rounded-2xl rounded-ee-sm self-end',
  automation: 'bg-tone-lavender text-foreground rounded-2xl rounded-ee-sm self-end',
  broadcast: 'bg-tone-lavender text-foreground rounded-2xl rounded-ee-sm self-end',
} as const;

/** The caption over an outgoing message: who or what sent it. */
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
    <span
      className={cn(
        'text-caption text-muted-foreground flex items-center gap-1 self-end font-bold [&_svg]:size-3',
        (message.sender_type === 'automation' || message.sender_type === 'broadcast') &&
          'text-tone-lavender-foreground',
      )}
    >
      {line.icon}
      <span>{line.text}</span>
    </span>
  );
}

/** The context card some kinds carry above the bubble (story reply, mention, shared post). */
const CONTEXT_KEYS: Partial<Record<string, string>> = {
  story_reply: INBOX_KEYS.message.storyReply,
  story_mention: INBOX_KEYS.message.storyMention,
  shared_post: INBOX_KEYS.message.sharedPost,
  referral: INBOX_KEYS.message.referral,
};

/** A file the message carries: the image itself while Meta's link lives, else a labelled tile. */
function Attachment({ message }: { message: Message }) {
  const { t } = useTranslation(INBOX_NS);
  const first = message.attachments[0];
  if (message.kind === 'image' && first?.url) {
    return (
      <img
        src={first.url}
        alt={t(INBOX_KEYS.message.media)}
        loading="lazy"
        className="aspect-[4/3] w-55 max-w-full rounded-2xl object-cover"
      />
    );
  }
  const tile = {
    image: { icon: <ImageIcon aria-hidden />, label: t(INBOX_KEYS.message.media) },
    video: { icon: <ImageIcon aria-hidden />, label: t(INBOX_KEYS.message.media) },
    audio: { icon: <Mic aria-hidden />, label: t(INBOX_KEYS.message.audio) },
    file: { icon: <FileIcon aria-hidden />, label: t(INBOX_KEYS.message.file) },
  }[message.kind as 'image' | 'video' | 'audio' | 'file'];
  if (!tile) return null;
  return (
    <span className="bg-muted text-foreground text-caption flex items-center gap-2 rounded-2xl px-3 py-2 font-semibold [&_svg]:size-4">
      {tile.icon}
      {tile.label}
    </span>
  );
}

/** A team reply's status line: Sending… / Sent / Not sent + Retry / Seen. */
function Status({
  message,
  isLastSeen,
  onRetry,
  retrying,
}: {
  message: Message;
  isLastSeen: boolean;
  onRetry: (message: Message) => void;
  retrying: boolean;
}) {
  const { t } = useTranslation(INBOX_NS);
  // "Seen" sits under the newest seen outgoing message, whoever sent it (prototype `lastSeen`).
  if (isLastSeen && message.seen_at && message.send_status !== 'failed') {
    return (
      <span className="text-link flex items-center gap-1 font-semibold">
        <Eye className="size-3" aria-hidden />
        {t(INBOX_KEYS.message.seen)}
      </span>
    );
  }
  if (message.sender_type !== 'team_member' || !message.send_status) return null;
  if (message.send_status === 'failed') {
    return (
      <>
        <span className="text-destructive flex items-center gap-1 font-semibold">
          <AlertCircle className="size-3" aria-hidden />
          {t(INBOX_KEYS.message.failed)}
        </span>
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
      </>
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
  return (
    <span className="flex items-center gap-1 font-semibold">
      <Check className="size-3" aria-hidden />
      {t(INBOX_KEYS.message.sent)}
    </span>
  );
}

/** The message itself: removed, a tap chip, or its file and text bubble. */
function Body({ message }: { message: Message }) {
  const { t } = useTranslation(INBOX_NS);
  if (message.is_unsent) {
    return (
      <span className="border-border text-muted-foreground rounded-2xl border-[1.5px] border-dashed px-3 py-2 text-sm italic">
        {t(INBOX_KEYS.message.removed)}
      </span>
    );
  }
  if (message.kind === 'button_tap' && message.tap) {
    // Prototype `data-fw-tapchip`: target icon, the bold label, then where it was tapped.
    return (
      <span
        data-slot="tap-chip"
        className="border-border bg-card flex max-w-[min(88%,28.75rem)] flex-wrap items-center gap-1.75 rounded-xl border-[1.5px] border-dashed px-3 py-2 text-[0.8125rem] leading-[1.35] font-bold"
      >
        <Target aria-hidden className="text-link size-3.25 flex-none" />
        <span className="break-words">
          {t(INBOX_KEYS.message.tapped, { label: message.tap.title ?? '' })}
        </span>
        {message.tap.source === 'starter' ? null : (
          <span className="text-muted-foreground font-medium">
            {t(INBOX_KEYS.message.tappedWhere)}
          </span>
        )}
      </span>
    );
  }
  return (
    <>
      <Attachment message={message} />
      {message.text ? (
        <p
          dir="auto"
          className={cn(
            'max-w-[min(82%,26.25rem)] px-3 py-2 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap',
            BUBBLE[message.sender_type],
          )}
        >
          {message.text}
        </p>
      ) : null}
    </>
  );
}

/**
 * One message in the log: who sent it, the context card, the file, the
 * text in its bubble — or a tap chip — then the meta line (time, edited,
 * the reply's status). Incoming sit at the start, outgoing at the end.
 */
export function MessageBubble({
  message,
  isLastSeen,
  onRetry,
  retrying,
  loved = false,
  onReact,
}: {
  message: Message;
  /** The newest seen team reply carries "Seen". */
  isLastSeen: boolean;
  onRetry: (message: Message) => void;
  retrying: boolean;
  /** The team hearted this message (this session). */
  loved?: boolean;
  /** Heart / un-heart one of her messages; absent without write access. */
  onReact?: (message: Message, loved: boolean) => void;
}) {
  const { t } = useTranslation(INBOX_NS);
  const { formatNumber } = useLocaleFormat();
  const incoming = message.sender_type === 'contact';
  const context = CONTEXT_KEYS[message.kind];
  const canReact = incoming && !message.is_unsent && onReact !== undefined;
  return (
    <li
      data-sender={message.sender_type}
      className={cn(
        'group/message flex flex-col gap-1',
        incoming ? 'items-start' : 'items-end',
      )}
    >
      <Caption message={message} />
      {context ? (
        <span className="bg-muted text-muted-foreground text-caption max-w-[min(82%,22.5rem)] rounded-xl px-3 py-2 font-semibold">
          {t(context)}
        </span>
      ) : null}
      <Body message={message} />
      <span className="text-muted-foreground text-micro flex flex-wrap items-center gap-2">
        <time dateTime={message.sent_at}>{formatAgo(message.sent_at, formatNumber)}</time>
        {canReact ? (
          <button
            type="button"
            data-slot="react-button"
            aria-pressed={loved}
            aria-label={t(loved ? INBOX_KEYS.message.unlove : INBOX_KEYS.message.love)}
            data-testid={INBOX_TEST_IDS.react}
            onClick={() => onReact(message, !loved)}
            // The design's heart (`data-fw-reactbtn`): a 32px bordered disc,
            // hidden until the message is hovered (or the button focused or
            // pressed) where there is hover; on touch and phones always shown.
            className={cn(
              'border-border bg-card hover:text-destructive inline-flex size-8 items-center justify-center rounded-4xl border transition-opacity',
              'opacity-0 group-hover/message:opacity-100 focus-visible:opacity-100 aria-pressed:opacity-100 [@media(hover:none)]:opacity-100',
              'max-md:opacity-100',
              loved && 'text-destructive',
            )}
          >
            <Heart className={cn('size-3.5', loved && 'fill-current')} aria-hidden />
          </button>
        ) : null}
        {message.is_edited ? (
          <span className="font-semibold">{t(INBOX_KEYS.message.edited)}</span>
        ) : null}
        <Status
          message={message}
          isLastSeen={isLastSeen}
          onRetry={onRetry}
          retrying={retrying}
        />
      </span>
    </li>
  );
}
