import { type SyntheticEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { cn } from '@/lib/utils.ts';
import {
  Bookmark,
  Camera,
  ChevronLeft,
  Heart,
  ImageIcon,
  MessageCircle,
  Mic,
  MoreHorizontal,
  PenLine,
  Phone,
  Search,
  Send,
  Tag,
  Video,
} from '@/shared/icons/index.ts';

import type { PickableMedia } from '../../../../shared/account-media.ts';
import {
  MediaKindBadge,
  type PostMediaKind,
  postMediaKindOf,
  PostPlayer,
  type PreviewFrame,
  previewFrameOf,
} from '../../../../shared/components/PostMedia/index.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { BuilderStep } from '../../edit.rail.ts';
import {
  COMMENTER_GRADIENT,
  INSTAGRAM_BLUE_DOT,
  INSTAGRAM_BLUE_TEXT,
  PREVIEW_FOCUS_MARK,
  tileGradient,
} from '../../edit.tiles.ts';
import { type Bubble, stepOfBubble } from './preview-bubbles.ts';

/** The avatar disc of an account in the phone (its first letter). */
function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      data-slot="pill"
      className={cn(
        'bg-tone-lavender text-tone-lavender-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-[0.6875rem] font-bold uppercase',
        className,
      )}
    >
      {name.slice(0, 1)}
    </span>
  );
}

/**
 * Props for the preview's post screen: the post, the commenter's comment and the public
 * reply.
 */
export interface PostScreenProps {
  /** The picked post's picture, when one is picked and loaded; the gradient otherwise. */
  picture?: string | null;
  /** The picked post: its play button plays it (or shows it large) in a popover. */
  media?: PickableMedia | null;
  handle: string;
  postLabel: string;
  /** Their comment as shown — the keyword in quotes, or the sample line. */
  comment: string | null;
  reply: string | null;
  /** The section the phone marks (where → the media, keywords → the comment, public reply). */
  focus?: BuilderStep | null;
}

/** The play button over the picked post, once its picture shows (plays it in a popover). */
function PostPlayerSlot({
  picture,
  media,
}: {
  picture: string | null;
  media: PickableMedia | null | undefined;
}) {
  if (!(picture && media)) return null;
  return (
    <span className="absolute inset-0 flex items-center justify-center">
      <PostPlayer media={media} size="lg" testId="builder-preview-player" />
    </span>
  );
}

/** The media box's shape per frame (Instagram: reels 9:16, feed posts 4:5 … 1.91:1). */
const FRAME_CLASS: Record<PreviewFrame, string> = {
  tall: 'aspect-9/16',
  portrait: 'aspect-4/5',
  square: 'aspect-square',
  landscape: 'aspect-[1.91/1]',
};

/**
 * The picked post's picture's width ÷ height, read when it loads (`null` until then, and
 * again for a different picture).
 */
function usePictureRatio(picture: string | null) {
  const [loaded, setLoaded] = useState<{ src: string; ratio: number } | null>(null);
  const ratio = loaded && loaded.src === picture ? loaded.ratio : null;
  const onLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget;
    if (picture && image.naturalHeight > 0) {
      setLoaded({ src: picture, ratio: image.naturalWidth / image.naturalHeight });
    }
  };
  return { ratio, onLoad };
}

/** A carousel's page dots under its media (the first page on show), as Instagram draws them. */
function CarouselDots() {
  return (
    <span
      aria-hidden
      data-testid="builder-preview-carousel-dots"
      className="absolute start-1/2 flex -translate-x-1/2 items-center gap-1 rtl:translate-x-1/2"
    >
      <span className="bg-instagram-blue size-1.5 rounded-full" />
      <span className="bg-muted-foreground/40 size-1.5 rounded-full" />
      <span className="bg-muted-foreground/40 size-1.5 rounded-full" />
    </span>
  );
}

/** The post's media: framed by its kind and shape, its kind badge, the "where" mark and Play. */
function PostMediaBox({
  picture,
  media,
  kind,
  focus,
}: {
  picture: string | null;
  media: PickableMedia | null | undefined;
  kind: PostMediaKind | null;
  focus: BuilderStep | null;
}) {
  const { t } = useTranslation(BUILDER_NS);
  const { ratio, onLoad } = usePictureRatio(picture);
  const frame = previewFrameOf(picture ? kind : null, ratio);
  return (
    <div
      data-slot="preview-media"
      data-frame={frame}
      className={cn(
        'from-mark-messenger to-count-unread relative flex items-center justify-center overflow-hidden bg-linear-to-br p-1',
        FRAME_CLASS[frame],
      )}
    >
      {picture ? (
        <img
          src={picture}
          alt=""
          referrerPolicy="no-referrer"
          data-testid="builder-preview-picture"
          onLoad={onLoad}
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
      {picture && kind && kind !== 'photo' ? (
        <MediaKindBadge kind={kind} className="absolute end-2 top-2 z-[1]" />
      ) : null}
      {/* The dashed frame marks the media only while "Someone comments on" is in view (H:827). */}
      <span
        data-part="where"
        data-current={focus === 'where' || undefined}
        className={cn(
          'text-background flex size-full items-center justify-center rounded-sm border border-dashed border-transparent font-mono text-[0.75rem]',
          'relative',
          focus === 'where' && 'border-background/80 bg-background/8',
        )}
      >
        {picture ? null : t(KEYS.preview.yourPost)}
      </span>
      <PostPlayerSlot picture={picture} media={media} />
    </div>
  );
}

/** The source screen of comment triggers: the post, their comment and your public reply. */
export function PostScreen({
  picture = null,
  media,
  handle,
  postLabel,
  comment,
  reply,
  focus = null,
}: PostScreenProps) {
  const { t } = useTranslation(BUILDER_NS);
  const commenter = t(KEYS.preview.commenter);
  const kind = media ? postMediaKindOf(media) : null;
  return (
    <div className="-mx-3 flex flex-col text-[0.8125rem]">
      <div className="flex items-center gap-2 px-3 py-2">
        <Avatar name={handle} className="ring-mark-instagram ring-2 ring-offset-1" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate font-semibold">{handle}</p>
          <p className="text-muted-foreground truncate text-[0.65625rem]">{postLabel}</p>
        </div>
        <MoreHorizontal aria-hidden className="size-4.5" />
      </div>
      <PostMediaBox picture={picture} media={media} kind={kind} focus={focus} />
      <div className="relative flex items-center gap-3.5 px-3 py-2" aria-hidden>
        <Heart className="size-5" />
        <MessageCircle className="size-5 -scale-x-100" />
        <Send className="size-5" />
        {picture && kind === 'carousel' ? <CarouselDots /> : null}
        <Bookmark className="ms-auto size-5" />
      </div>
      <div className="flex flex-col px-3 pb-3 text-[0.78125rem]">
        <p className="font-semibold">{t(KEYS.preview.likes)}</p>
        <p className="mt-0.5 leading-snug">
          <b>{handle}</b> {t(KEYS.preview.caption)}
        </p>
        <p className="text-muted-foreground mt-1.5 text-[0.75rem]">
          {t(KEYS.preview.viewComments)}
        </p>
        {comment ? (
          <div
            data-testid="builder-preview-comment"
            data-part="keywords"
            data-current={focus === 'keywords' || undefined}
            className={cn(
              'relative mt-2 flex gap-2',
              focus === 'keywords' && PREVIEW_FOCUS_MARK,
            )}
          >
            <span
              aria-hidden
              data-slot="pill"
              className={cn(
                'size-6.5 shrink-0 rounded-full bg-linear-to-br',
                COMMENTER_GRADIENT,
              )}
            />
            <div className="min-w-0 flex-1 leading-snug">
              <p>
                <b>@{commenter}</b> {comment}
              </p>
              <p className="text-muted-foreground mt-0.5 text-[0.6875rem]">
                {t(KEYS.preview.commentAge)}{' '}
                <span className="ms-2">{t(KEYS.preview.reply)}</span>
              </p>
            </div>
            <Heart aria-hidden className="text-muted-foreground mt-1 size-3.5" />
          </div>
        ) : null}
        {comment && reply ? (
          <div
            className={cn(
              'relative ms-8.5 mt-2 flex gap-2',
              focus === 'publicReply' && PREVIEW_FOCUS_MARK,
            )}
            data-part="publicReply"
            data-current={focus === 'publicReply' || undefined}
            data-testid="builder-preview-public-reply"
          >
            <Avatar name={handle} className="size-5.5" />
            <div className="min-w-0 flex-1 leading-snug">
              <p>
                <b>{handle}</b> <span className="text-info">@{commenter}</span> {reply}
              </p>
              <p className="text-muted-foreground mt-0.5 text-[0.6875rem]">
                {t(KEYS.preview.replyAge)}{' '}
                <span className="ms-2">{t(KEYS.preview.reply)}</span>
              </p>
            </div>
          </div>
        ) : null}
      </div>
      <div className="flex items-center gap-2 border-t px-3 pt-2 pb-1">
        <Avatar name={handle} className="size-6.5" />
        <span className="text-muted-foreground flex-1">{t(KEYS.preview.addComment)}</span>
      </div>
    </div>
  );
}

/** The source screen of story triggers: the story and their reply to it. */
export function StoryScreen({
  picture = null,
  handle,
  words,
  focus = null,
}: {
  /** The picked story's picture, when one is picked and loaded. */
  picture?: string | null;
  handle: string;
  words: string | null;
  /** "Which story" in view marks the story's header (H:827). */
  focus?: BuilderStep | null;
}) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div
      data-slot="preview-story"
      className="bg-tone-blush text-tone-blush-foreground relative flex aspect-9/14 flex-col justify-between overflow-hidden rounded-lg p-3 text-[0.8125rem]"
    >
      {picture ? (
        <img
          src={picture}
          alt=""
          referrerPolicy="no-referrer"
          data-testid="builder-preview-picture"
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
      <div
        data-part="story"
        data-current={focus === 'story' || undefined}
        className={cn(
          'relative flex items-center gap-2 rounded-lg border border-dashed border-transparent p-1 font-semibold',
          focus === 'story' && 'bg-background/8 border-current',
        )}
      >
        <Avatar name={handle} />
        {handle}
      </div>
      {words ? (
        <p
          data-slot="pill"
          className="bg-background text-foreground relative self-end rounded-full px-3 py-1.5"
        >
          <span className="text-muted-foreground block text-[0.6875rem]">
            {t(KEYS.preview.storyReply)}
          </span>
          {words}
        </p>
      ) : null}
    </div>
  );
}

/** The inbox's other rows: a fixed sample from the locale (`preview.inboxRows`). */
const INBOX_ROWS = z.array(z.object({ name: z.string(), line: z.string() }));

/** Props for the preview's inbox: the account, the new row's sender and its line. */
export interface InboxScreenProps {
  /** The account the inbox belongs to (the header). */
  owner: string;
  name: string;
  line: string;
  /** The words section in view marks the new row (H:3726 `pvCur.kw`). */
  marked?: boolean;
}

/** A round gradient avatar of the inbox (the prototype's photo stand-ins). */
function GradientAvatar({ gradient }: { gradient: string }) {
  return (
    <span
      aria-hidden
      data-slot="pill"
      className={cn('size-10 shrink-0 rounded-full bg-linear-to-br', gradient)}
    />
  );
}

/**
 * The Instagram inbox: back + the account + compose, Search, Messages / Requests, the new
 * row on top (bold, with a blue unread dot), then the sample rows under it, each with its
 * camera.
 */
export function InboxScreen({ owner, name, line, marked = false }: InboxScreenProps) {
  const { t } = useTranslation(BUILDER_NS);
  const parsed = INBOX_ROWS.safeParse(t(KEYS.preview.inboxRows, { returnObjects: true }));
  const rows = parsed.success ? parsed.data : [];
  return (
    <div className="flex flex-col gap-2 text-[0.8125rem]" data-slot="preview-inbox">
      <div className="flex items-center gap-2">
        <ChevronLeft
          className="size-4.5 rtl:-scale-x-100"
          aria-label={t(KEYS.preview.back)}
        />
        <p className="min-w-0 flex-1 truncate text-[0.9375rem] font-bold">{owner}</p>
        <PenLine className="size-4" aria-hidden />
      </div>
      <p className="bg-muted text-muted-foreground flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.75rem]">
        <Search className="size-3.5" aria-hidden />
        {t(KEYS.preview.search)}
      </p>
      <div className="flex items-center justify-between text-[0.8125rem] font-bold">
        <span>{t(KEYS.preview.messagesHeading)}</span>
        <span className={cn(INSTAGRAM_BLUE_TEXT, 'font-semibold')}>
          {t(KEYS.preview.requests)}
        </span>
      </div>
      <ul className="flex flex-col gap-3">
        <li
          className={cn(
            'relative flex items-center gap-2.5',
            marked && PREVIEW_FOCUS_MARK,
          )}
          data-current={marked || undefined}
          data-testid="builder-preview-inbox-row"
        >
          <GradientAvatar gradient={COMMENTER_GRADIENT} />
          <div className="min-w-0 flex-1">
            <p className="font-bold">{name}</p>
            <p className="truncate font-semibold">{line}</p>
          </div>
          <span
            aria-hidden
            data-slot="pill"
            className={cn(INSTAGRAM_BLUE_DOT, 'size-2 rounded-full')}
          />
        </li>
        {rows.map((row, index) => (
          <li key={row.name} className="flex items-center gap-2.5 opacity-70">
            <GradientAvatar gradient={tileGradient(index + 1)} />
            <div className="min-w-0 flex-1">
              <p>{row.name}</p>
              <p className="text-muted-foreground truncate">{row.line}</p>
            </div>
            <Camera aria-hidden className="text-muted-foreground size-4.5" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Props for the preview's DM thread screen: who it is with, what started it, the tags it
 * adds, the bubbles to show and the typing and done states.
 */
export interface DmScreenProps {
  name: string;
  /** What started the thread — the context line ("Commented on your post"); none for DMs. */
  context: 'post' | 'story' | null;
  /** The tags the automation adds — the private "Tagged …" chip. */
  tags: readonly string[];
  bubbles: readonly Bubble[];
  typing: boolean;
  done: boolean;
  /** The section in view: its bubbles (or the tags chip) carry the dashed mark. */
  focus?: BuilderStep | null;
}

/** The DM thread's chrome: back, the person, "Active now" and the call button. */
function DmHeader({ name }: { name: string }) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div className="flex items-center gap-2 border-b pb-2">
      <ChevronLeft
        className="size-4.5 rtl:-scale-x-100"
        aria-label={t(KEYS.preview.back)}
      />
      <Avatar name={name} />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate font-bold">{name}</p>
        <p className="text-muted-foreground text-[0.6875rem]">
          {t(KEYS.preview.activeNow)}
        </p>
      </div>
      <Phone className="size-4" aria-hidden />
      <Video className="size-4.5" aria-hidden />
    </div>
  );
}

/** The "Message…" bar at the foot of the thread, with the camera, mic and picture icons. */
function DmComposer() {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div
      data-slot="pill"
      className="text-muted-foreground mt-auto flex items-center gap-2 rounded-full border px-2 py-1.5 text-[0.75rem]"
    >
      <span
        aria-hidden
        data-slot="pill"
        className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-full"
      >
        <Camera className="size-3.5" />
      </span>
      <span className="flex-1">{t(KEYS.preview.composer)}</span>
      <Mic className="size-3.5" aria-hidden />
      <ImageIcon className="size-3.5" aria-hidden />
    </div>
  );
}

/** The bubbles of the thread, the typing line and the closing note. */
function DmBubbles({
  bubbles,
  typing,
  done,
  focus,
}: Pick<DmScreenProps, 'bubbles' | 'typing' | 'done' | 'focus'>) {
  const { t } = useTranslation(BUILDER_NS);
  if (bubbles.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center text-[0.8125rem]">
        {t(KEYS.preview.empty)}
      </p>
    );
  }
  return (
    <ol className="flex flex-col gap-2" aria-live="polite">
      {bubbles.map((bubble) => {
        const marked = focus != null && stepOfBubble(bubble.id) === focus;
        return (
          <li
            key={bubble.id}
            data-part={stepOfBubble(bubble.id)}
            data-current={marked || undefined}
            className={cn(
              'relative flex max-w-[85%] flex-col gap-1',
              marked && PREVIEW_FOCUS_MARK,
              // The thread is the person's phone: the business writes on the left, they reply on the right.
              bubble.from === 'them' ? 'items-end self-end' : 'self-start',
            )}
          >
            <p
              data-slot="chat-bubble"
              className={cn(
                'rounded-2xl px-3 py-2 whitespace-pre-line',
                bubble.from === 'them'
                  ? 'bg-brand-mark-strong/70 text-primary-foreground'
                  : 'bg-muted',
              )}
            >
              {bubble.text}
            </p>
            {bubble.buttons.map((button) => (
              <span
                key={button}
                data-slot="chat-button"
                className="bg-background w-full rounded-lg border px-3 py-1.5 text-center font-semibold"
              >
                {button}
              </span>
            ))}
          </li>
        );
      })}
      {typing ? (
        <li className="text-muted-foreground self-end text-[0.6875rem]">
          {t(KEYS.preview.typing)}
        </li>
      ) : null}
      {done ? (
        <li
          className="text-success self-center text-[0.75rem] font-semibold"
          data-testid="builder-preview-done"
        >
          {t(KEYS.preview.done)}
        </li>
      ) : null}
    </ol>
  );
}

/**
 * The DM thread the automation sends, in Instagram's chrome: the header, "Today 9:41", what
 * started it, the bubbles, the private "Tagged …" chip and the "Message…" composer.
 */
export function DmScreen({
  name,
  context,
  tags,
  bubbles,
  typing,
  done,
  focus = null,
}: DmScreenProps) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div
      className="flex min-h-full flex-col gap-2.5 text-[0.8125rem]"
      data-slot="preview-dm"
    >
      <DmHeader name={name} />
      <p className="text-muted-foreground text-center text-[0.6875rem]">
        {t(KEYS.preview.today, { time: t(KEYS.preview.clock) })}
      </p>
      {context ? (
        <p className="text-muted-foreground self-end text-[0.6875rem]">
          {t(context === 'post' ? KEYS.preview.commentedOn : KEYS.preview.repliedTo)}
        </p>
      ) : null}
      <DmBubbles bubbles={bubbles} typing={typing} done={done} focus={focus} />
      {tags.length > 0 && bubbles.length > 0 ? (
        <p
          data-slot="pill"
          data-testid="builder-preview-tagged"
          data-part="tags"
          data-current={focus === 'tags' || undefined}
          className={cn(
            'bg-tone-butter text-tone-butter-foreground relative flex items-center gap-1 self-center rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold',
            focus === 'tags' && PREVIEW_FOCUS_MARK,
          )}
        >
          <Tag className="size-3" aria-hidden />
          {t(KEYS.preview.tagged, { tags: tags.join(', ') })}
        </p>
      ) : null}
      <DmComposer />
    </div>
  );
}
