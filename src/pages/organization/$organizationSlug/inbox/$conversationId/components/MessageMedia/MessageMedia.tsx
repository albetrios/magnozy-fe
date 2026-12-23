import { useBlocker } from '@tanstack/react-router';
import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import { cn } from '@/lib/utils.ts';
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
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
import { ImageIcon, Play } from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import {
  DEFAULT_PREVIEW_PLACEMENT,
  isVideoMedia,
  type PreviewPlacement,
  previewPlacementBeside,
} from './message-media.util.ts';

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

/** On touch a tap opens a shared post in a sheet and a grid tile in a popover; the rest play in place. */
const TAP_OPENS: Partial<Record<MessageMediaShape, 'sheet' | 'popover'>> = {
  post: 'sheet',
  tile: 'popover',
};

type PreviewVariant = 'card' | 'sheet';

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
  if (!asVideo) {
    return (
      <img
        src={url}
        alt={variant === 'card' ? '' : name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={onError}
        className="size-full object-cover"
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
      controls={variant === 'sheet'}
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
      className="size-full object-cover"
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
            variant === 'sheet' && 'mx-auto max-w-full rounded-xl',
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
function CaptionLines({ caption, onOpen }: { caption: string; onOpen?: () => void }) {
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
      onClick={onOpen}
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

/** While mounted, the phone's Back closes the sheet and stays in the chat. */
function CloseOnBack({ onClose }: { onClose: () => void }) {
  useBlocker({
    shouldBlockFn: ({ action }) => {
      if (action !== 'BACK') return false;
      onClose();
      return true;
    },
    enableBeforeUnload: false,
  });
  return null;
}

/** A shared post on a touch screen: a tap on it or on its caption opens the preview in a sheet. */
function TouchPost({
  caption,
  thumb,
  preview,
  open,
  onOpenChange,
}: {
  caption: string | null;
  thumb: ReactElement;
  preview: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation(INBOX_NS);
  const { t: tCommon } = useTranslation(I18N_NAMESPACES.common);
  return (
    <>
      {thumb}
      {caption ? (
        <CaptionLines caption={caption} onOpen={() => onOpenChange(true)} />
      ) : null}
      {open ? <CloseOnBack onClose={() => onOpenChange(false)} /> : null}
      <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
        <ResponsiveDialogContent
          closeLabel={tCommon('a11y.close')}
          // Over the phone thread layer (z-[55] in InboxLayout).
          layerClassName="z-[60]"
          aria-describedby={undefined}
          data-testid={INBOX_TEST_IDS.mediaPreview}
        >
          <ResponsiveDialogTitle>
            {t(INBOX_KEYS.message.sharedPost)}
          </ResponsiveDialogTitle>
          <ResponsiveDialogBody>{preview}</ResponsiveDialogBody>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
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
 * its caption, which shows two lines here (Round 3 bug 14); ×, Escape, a tap outside and the
 * phone's Back close it. A link Meta no longer serves (they expire) shows a plain tile, whose larger
 * view is the caption alone; a story link that turns out to be a video is played as one.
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
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [asVideo, setAsVideo] = useState(() => isVideoMedia({ type, url }));
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const tall = shape === 'story' || (shape === 'post' && asVideo);

  const isShown = Boolean(url) && !failed;
  // Nothing more to show than the tile itself.
  if (!isShown && !caption) return <MediaUnavailable shape={shape} />;

  const media = (variant: 'thumb' | PreviewVariant) =>
    url && isShown ? (
      <MediaElement
        url={url}
        name={name}
        asVideo={asVideo}
        playing={playing}
        variant={variant}
        // A story link can be a video under an image-looking address: try it as one.
        onError={() => (asVideo ? setFailed(true) : setAsVideo(true))}
      />
    ) : null;

  const opens = canHover ? null : (TAP_OPENS[shape] ?? null);
  const canPlayInPlace = isShown && asVideo && opens === null;
  const onTap = () => {
    if (opens === 'sheet') setIsPreviewOpen(true);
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
      <TouchPost
        caption={caption}
        thumb={thumb}
        preview={preview('sheet')}
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
      />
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
