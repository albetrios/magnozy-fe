import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/shared/components/ui/hover-card.tsx';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover.tsx';
import { useCanHover } from '@/shared/hooks/useCanHover/index.ts';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import { ImageIcon, Play } from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import {
  DEFAULT_PREVIEW_PLACEMENT,
  isVideoMedia,
  type PreviewPlacement,
  previewPlacementBeside,
} from './message-media.util.ts';
import { PhoneMediaView } from './PhoneMediaView.tsx';
import { useViewInHistory } from './useViewInHistory.ts';

/**
 * How a piece of media sits in the chat — the shape Instagram gives it in a DM; `tile` is one
 * square of a message's grid of photos and videos (lane 12 #5).
 */
export type MessageMediaShape = 'photo' | 'story' | 'post' | 'tile';

/**
 * The inline size per shape: a phone DM's photo, a story's tall frame, a post card's picture, a
 * grid's square (as wide as its column).
 */
const THUMB_CLASS: Record<MessageMediaShape, string> = {
  photo: 'aspect-4/3 w-60 rounded-2xl',
  story: 'aspect-9/16 w-30 rounded-xl',
  post: 'aspect-4/5 w-full',
  tile: 'aspect-square w-full rounded-xl',
};

/** The hover preview's size per shape (tall for stories and reels). */
const PREVIEW_CLASS = {
  tall: 'aspect-9/16 h-110',
  wide: 'max-h-110 w-90',
} as const;

/** The larger view's card: as large as its picture, no padding. */
const PREVIEW_CARD_CLASS = 'flex w-auto max-w-95 flex-col gap-0 overflow-hidden p-0';

/** A link Meta no longer serves, or a picture that would not load: a plain tile of its shape. */
function MediaUnavailable({ shape }: { shape: MessageMediaShape }) {
  const { t } = useTranslation(INBOX_NS);
  return (
    <span
      className={cn(
        'bg-muted text-muted-foreground flex items-center justify-center gap-2 text-[0.75rem] font-semibold',
        THUMB_CLASS[shape],
        shape === 'post' && 'aspect-4/5',
      )}
    >
      <ImageIcon className="size-4" aria-hidden />
      {t(INBOX_KEYS.message.media)}
    </span>
  );
}

/**
 * The inline picture or first frame, as a button: its size per shape, a play mark on a still
 * video. A hover card's or popover's trigger (`asChild`) hands it its own props — state, the
 * handlers, the ref — which reach the button, each handler run before the thumb's own.
 */
function MediaThumb({
  name,
  shape,
  tall,
  playMark,
  pressed,
  onTap,
  onHover,
  children,
  onClick,
  onPointerEnter,
  onPointerLeave,
  ...trigger
}: Omit<ComponentProps<'button'>, 'children'> & {
  name: string;
  shape: MessageMediaShape;
  tall: boolean;
  /** A video not playing shows the play mark. */
  playMark: boolean;
  /** A video that plays in place: whether it is playing (`aria-pressed`). */
  pressed: boolean | undefined;
  onTap: () => void;
  onHover: (hovered: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button
      {...trigger}
      type="button"
      data-slot="message-media"
      aria-label={name}
      aria-pressed={pressed}
      onClick={(event) => {
        onClick?.(event);
        onTap();
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        onHover(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        onHover(false);
      }}
      className={cn(
        'bg-muted relative block overflow-hidden',
        shape === 'post' ? 'w-full' : 'border-border border',
        THUMB_CLASS[shape],
        tall && shape === 'post' && 'aspect-9/16',
      )}
    >
      {children}
      {playMark ? (
        <span className="absolute inset-0 flex items-center justify-center">
          <span
            data-slot="pill"
            className="bg-overlay/50 text-primary-foreground flex size-10 items-center justify-center rounded-full"
          >
            <Play className="size-4 fill-current" aria-hidden />
          </span>
        </span>
      ) : null}
    </button>
  );
}

type TapView = 'sheet' | 'popover';

/** On touch a tap opens a shared post in a sheet and a grid tile in a popover; the rest play in place. */
const TAP_OPENS: Partial<Record<MessageMediaShape, TapView>> = {
  post: 'sheet',
  tile: 'popover',
};

/** What a tap opens: on a phone always the sheet, whose chat is the whole screen (Round 3 bug 5). */
function tapViewOf({
  shape,
  inSheet,
  canHover,
}: {
  shape: MessageMediaShape;
  inSheet: boolean;
  canHover: boolean;
}): TapView | null {
  if (inSheet) return 'sheet';
  return canHover ? null : (TAP_OPENS[shape] ?? null);
}

/** `card` beside the chat, `sheet` on touch, `phone` a sheet that shows the whole picture, a tall one too. */
type PreviewVariant = 'card' | 'sheet' | 'phone';

/** The picture or the video itself: inline (`thumb`), or in one of the two larger views. */
function MediaElement({
  url,
  name,
  asVideo,
  playing,
  variant,
  onError,
}: {
  url: string;
  name: string;
  asVideo: boolean;
  playing: boolean;
  variant: 'thumb' | PreviewVariant;
  onError: () => void;
}) {
  const fit =
    variant === 'phone'
      ? 'max-h-[60vh] size-full object-contain'
      : 'size-full object-cover';
  if (!asVideo) {
    return (
      <img
        src={url}
        alt={variant === 'card' ? '' : name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={onError}
        className={fit}
      />
    );
  }
  return (
    <video
      src={url}
      muted
      loop
      playsInline
      preload="metadata"
      controls={variant === 'sheet' || variant === 'phone'}
      autoPlay={variant !== 'thumb' || playing}
      onError={onError}
      ref={(element) => {
        if (!element || variant !== 'thumb') return;
        // `play()` may refuse (autoplay rules) or, in older engines, return nothing.
        if (playing)
          void Promise.resolve()
            .then(() => element.play())
            .catch(() => {});
        else element.pause();
      }}
      className={fit}
    />
  );
}

/** The larger view: the picture or the playing video, when Meta still serves it, over the whole caption. */
function MediaPreview({
  media,
  tall,
  caption,
  variant = 'card',
}: {
  media: ReactNode;
  tall: boolean;
  caption: string | null;
  variant?: PreviewVariant;
}) {
  return (
    <>
      {media ? (
        <span
          className={cn(
            'bg-muted block overflow-hidden',
            tall ? PREVIEW_CLASS.tall : PREVIEW_CLASS.wide,
            variant !== 'card' && 'mx-auto max-w-full rounded-xl',
            variant === 'phone' && 'max-h-none',
          )}
        >
          {media}
        </span>
      ) : null}
      {caption ? (
        <p
          dir="auto"
          className={cn(
            'text-[0.8125rem] leading-relaxed wrap-anywhere whitespace-pre-wrap',
            // The sheet scrolls as a whole; the card beside the chat scrolls its caption.
            variant === 'card' ? 'max-h-36 overflow-y-auto px-3 py-2.5' : 'pt-3',
          )}
        >
          {caption}
        </p>
      ) : null}
    </>
  );
}

/** The caption under a shared post: two lines here, whole in the preview — which a tap opens on touch. */
function CaptionLines({
  caption,
  onOpen,
}: {
  caption: string;
  onOpen?: (from: HTMLElement) => void;
}) {
  const lines = (
    <span dir="auto" className="line-clamp-2 text-[0.8125rem] leading-snug wrap-anywhere">
      {caption}
    </span>
  );
  if (!onOpen) return <span className="px-3 py-2">{lines}</span>;
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(event) => onOpen(event.currentTarget)}
      data-testid={INBOX_TEST_IDS.sharedPostCaption}
      className="px-3 py-2 text-start"
    >
      {lines}
    </button>
  );
}

/** Where a pointer hovers: the larger view opens beside the chat, a grid tile's clear of its grid. */
function HoverMedia({
  caption,
  thumb,
  thumbElement,
  previewClearOf,
  preview,
  open,
  onOpenChange,
}: {
  caption: string | null;
  thumb: ReactElement;
  thumbElement: RefObject<HTMLButtonElement | null>;
  previewClearOf: RefObject<HTMLElement | null> | undefined;
  preview: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [placement, setPlacement] = useState<PreviewPlacement>(DEFAULT_PREVIEW_PLACEMENT);
  // A grid tile's view is placed as it opens, clear of the whole grid.
  const openPreview = (next: boolean) => {
    const area = previewClearOf?.current;
    const tile = thumbElement.current;
    if (next && tile && area) {
      setPlacement(
        previewPlacementBeside({
          tile: tile.getBoundingClientRect(),
          area: area.getBoundingClientRect(),
          viewportWidth: window.innerWidth,
        }),
      );
    }
    onOpenChange(next);
  };
  return (
    <>
      <HoverCard open={open} onOpenChange={openPreview} openDelay={300} closeDelay={80}>
        <HoverCardTrigger asChild>{thumb}</HoverCardTrigger>
        <HoverCardContent
          side={placement.side}
          align="center"
          sideOffset={placement.sideOffset}
          className={PREVIEW_CARD_CLASS}
        >
          {preview}
        </HoverCardContent>
      </HoverCard>
      {caption ? <CaptionLines caption={caption} /> : null}
    </>
  );
}

/**
 * Whether the popover or hover view is open. Once the sheet takes over (the window went narrow) it
 * closes for good, so widening the window again does not bring it back.
 */
function usePreviewOpen(inSheet: boolean) {
  const [isOpen, setIsOpen] = useState(false);
  if (inSheet && isOpen) setIsOpen(false);
  return [isOpen, setIsOpen] as const;
}

/**
 * Whether the media plays as a video, and whether it would not load at all. A fresh link gets a
 * fresh try: the old one may only have expired, or met a dropped connection
 * (fix-inbox-truth-and-handover #3).
 */
function useMediaLoad({ type, url }: { type: string; url: string | null }) {
  const [asVideo, setAsVideo] = useState(() => isVideoMedia({ type, url }));
  const [failed, setFailed] = useState(false);
  const [triedUrl, setTriedUrl] = useState(url);
  if (url !== triedUrl) {
    setTriedUrl(url);
    if (failed) {
      setFailed(false);
      setAsVideo(isVideoMedia({ type, url }));
    }
  }
  return { asVideo, setAsVideo, failed, setFailed };
}

/** Where a tap opens the sheet: from the picture, or from a shared post's caption. */
function SheetMedia({
  shape,
  name,
  caption,
  thumb,
  opener,
  thumbElement,
  open,
  onOpen,
  onOpenChange,
  children,
}: {
  shape: MessageMediaShape;
  name: string;
  caption: string | null;
  thumb: ReactElement;
  opener: RefObject<HTMLElement | null>;
  thumbElement: RefObject<HTMLButtonElement | null>;
  open: boolean;
  onOpen: (from: HTMLElement) => void;
  onOpenChange: (open: boolean) => void;
  /** The larger view. */
  children: ReactNode;
}) {
  const { t } = useTranslation(INBOX_NS);
  return (
    <>
      {thumb}
      {caption ? <CaptionLines caption={caption} onOpen={onOpen} /> : null}
      {open ? (
        <PhoneMediaView
          title={shape === 'post' ? t(INBOX_KEYS.message.sharedPost) : name}
          opener={opener}
          fallback={thumbElement}
          onOpenChange={onOpenChange}
        >
          {children}
        </PhoneMediaView>
      ) : null}
    </>
  );
}

/**
 * One picture or video in the chat, as Instagram shows it in a DM — her photo, the story she
 * answered or mentioned you in, the post or reel she shared — and, resting the pointer on it, a
 * larger preview beside the chat (no modal): the picture, or the video playing muted on a loop,
 * with the whole caption under it. Inline, a video shows its first frame and a play mark, and plays
 * while hovered. On a touch screen a tap plays or pauses it in place — and a grid tile, too small
 * to see well, opens the same larger view in a popover instead (lane 12 #5: outside tap or Escape
 * closes it, focus goes back to the tile). A shared post opens it in a sheet, from the post or from
 * its caption, which shows two lines here (Round 3 bug 14), and on a phone, where the chat is the
 * whole screen, so does every one of them (`PhoneMediaView`, Round 3 bug 5); ×, Escape, a tap
 * outside and Back close it (`useViewInHistory`). A link Meta no longer serves (they expire) shows a plain tile, whose larger
 * view is the caption alone, until the chat brings a fresh link; a story link that turns out to be a video is played as one.
 */
export function MessageMedia({
  type,
  url,
  shape,
  caption = null,
  label,
  previewClearOf,
}: {
  /** Meta's attachment type (`image`, `video`, `ig_reel`, `story_mention`…). */
  type: string;
  url: string | null;
  shape: MessageMediaShape;
  /** A shared post's caption: two lines under it, whole in the preview. */
  caption?: string | null;
  /** Its accessible name — a grid tile's says which of the files it is ("2 of 4"). */
  label?: string;
  /** The grid it sits in: its larger view opens beside the whole grid, never over a tile. */
  previewClearOf?: RefObject<HTMLElement | null>;
}) {
  const { t } = useTranslation(INBOX_NS);
  const name = label ?? t(INBOX_KEYS.message.media);
  const canHover = useCanHover();
  // The button, for placing its larger view as it opens — a ref, so mounting costs no render.
  const thumbElement = useRef<HTMLButtonElement>(null);
  /** What opened the sheet — the picture or its caption — for focus to go back to. */
  const opener = useRef<HTMLElement>(null);
  const sheet = useViewInHistory();
  const { asVideo, setAsVideo, failed, setFailed } = useMediaLoad({ type, url });
  const [playing, setPlaying] = useState(false);
  const isPhone = !useMediaQuery(MEDIA_QUERIES.desktop);
  const inSheet = isPhone || sheet.isOpen;
  const [isPreviewOpen, setIsPreviewOpen] = usePreviewOpen(inSheet);
  const tall = shape === 'story' || (shape === 'post' && asVideo);

  const isShown = Boolean(url) && !failed;
  // Nothing more to show than the tile itself.
  if (!isShown && !caption) return <MediaUnavailable shape={shape} />;

  const onMediaError = () => {
    // A story link can be a video under an image-looking address: try it as one.
    if (!asVideo) {
      setAsVideo(true);
      return;
    }
    setFailed(true);
    setPlaying(false);
    if (caption) return;
    // Nothing is left to show, and a fresh link must not open the larger view by itself.
    sheet.setOpen(false);
    setIsPreviewOpen(false);
  };
  const media = (variant: 'thumb' | PreviewVariant) =>
    url && isShown ? (
      <MediaElement
        url={url}
        name={name}
        asVideo={asVideo}
        playing={playing}
        variant={variant}
        onError={onMediaError}
      />
    ) : null;

  // Turned on its side with the sheet open, a phone can pass for a tablet: the sheet stays.
  const opens = tapViewOf({ shape, inSheet, canHover });
  const canPlayInPlace = isShown && asVideo && opens === null;
  const openSheet = (from: HTMLElement | null) => {
    opener.current = from;
    sheet.setOpen(true);
  };
  const onTap = () => {
    if (opens === 'sheet') openSheet(thumbElement.current);
    else if (canPlayInPlace) setPlaying((now) => !now);
  };
  const popup = opens === 'sheet' ? 'dialog' : undefined;
  const thumb = isShown ? (
    <MediaThumb
      ref={thumbElement}
      name={name}
      shape={shape}
      tall={tall}
      playMark={asVideo && !playing}
      pressed={canPlayInPlace ? playing : undefined}
      aria-haspopup={popup}
      onTap={onTap}
      onHover={(hovered) => canHover && asVideo && setPlaying(hovered)}
    >
      {media('thumb')}
    </MediaThumb>
  ) : (
    <button
      ref={thumbElement}
      type="button"
      aria-label={name}
      aria-haspopup={popup}
      onClick={onTap}
      className="flex w-full flex-col"
    >
      <MediaUnavailable shape={shape} />
    </button>
  );

  const preview = (variant: PreviewVariant) => (
    <MediaPreview
      media={media(variant)}
      tall={tall}
      caption={caption}
      variant={variant}
    />
  );

  if (opens === 'sheet') {
    return (
      <SheetMedia
        shape={shape}
        name={name}
        caption={caption}
        thumb={thumb}
        opener={opener}
        thumbElement={thumbElement}
        open={sheet.isOpen}
        onOpen={openSheet}
        onOpenChange={sheet.setOpen}
      >
        {preview(isPhone ? 'phone' : 'sheet')}
      </SheetMedia>
    );
  }
  if (opens === 'popover') {
    return (
      <Popover open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <PopoverTrigger asChild>{thumb}</PopoverTrigger>
        <PopoverContent side="bottom" aria-label={name} className={PREVIEW_CARD_CLASS}>
          {preview('card')}
        </PopoverContent>
      </Popover>
    );
  }
  if (!canHover) return thumb;
  return (
    <HoverMedia
      caption={caption}
      thumb={thumb}
      thumbElement={thumbElement}
      previewClearOf={previewClearOf}
      preview={preview('card')}
      open={isPreviewOpen}
      onOpenChange={setIsPreviewOpen}
    />
  );
}
