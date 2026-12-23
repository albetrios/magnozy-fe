import {
  type ComponentProps,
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

import { INBOX_KEYS, INBOX_NS } from '../../../inbox.constants.ts';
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

/** The larger view: the picture or the playing video, and the whole caption under it. */
function MediaPreview({
  media,
  tall,
  caption,
}: {
  media: ReactNode;
  tall: boolean;
  caption: string | null;
}) {
  return (
    <>
      <span
        className={cn(
          'bg-muted block overflow-hidden',
          tall ? PREVIEW_CLASS.tall : PREVIEW_CLASS.wide,
        )}
      >
        {media}
      </span>
      {caption ? (
        <p
          dir="auto"
          className="max-h-36 overflow-y-auto px-3 py-2.5 text-[0.8125rem] leading-relaxed wrap-anywhere whitespace-pre-wrap"
        >
          {caption}
        </p>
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
 * closes it, focus goes back to the tile). On a phone the chat is the whole screen, so a tap on any
 * of them opens the larger view in a sheet over it (`PhoneMediaView`, Round 3 bug 5), a video with
 * its controls; ×, Escape, a tap outside and Back close it. A link Meta no longer serves (they expire) shows a
 * plain tile; a story link that turns out to be a video is played as one.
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
  /** A shared post's caption, shown whole in the preview. */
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
  const [placement, setPlacement] = useState<PreviewPlacement>(DEFAULT_PREVIEW_PLACEMENT);
  const [asVideo, setAsVideo] = useState(() => isVideoMedia({ type, url }));
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const isPhone = !useMediaQuery(MEDIA_QUERIES.desktop);
  const phoneView = useViewInHistory();
  // Turned on its side with the view open, a phone can pass for a tablet: the view stays.
  const opensSheet = isPhone || phoneView.isOpen;
  const tall = shape === 'story' || (shape === 'post' && asVideo);

  if (!url || failed) return <MediaUnavailable shape={shape} />;

  const fail = () => {
    setFailed(true);
    phoneView.setOpen(false);
  };
  const media = (variant: 'thumb' | 'preview') =>
    asVideo ? (
      <video
        src={url}
        muted
        loop
        playsInline
        preload="metadata"
        controls={variant === 'preview' && opensSheet}
        autoPlay={variant === 'preview' || playing}
        onError={fail}
        ref={(element) => {
          if (!element || variant === 'preview') return;
          // `play()` may refuse (autoplay rules) or, in older engines, return nothing.
          if (playing)
            void Promise.resolve()
              .then(() => element.play())
              .catch(() => {});
          else element.pause();
        }}
        className="size-full object-cover"
      />
    ) : (
      <img
        src={url}
        alt={variant === 'thumb' ? name : ''}
        loading="lazy"
        referrerPolicy="no-referrer"
        // A story link can be a video under an image-looking address: try it as one.
        onError={() => (asVideo ? fail() : setAsVideo(true))}
        className="size-full object-cover"
      />
    );

  // On touch a grid tile opens its larger view on a tap, instead of playing in place.
  const opensOnTap = !canHover && shape === 'tile';
  const canPlayInPlace = asVideo && !opensOnTap && !opensSheet;
  const thumb = (
    <MediaThumb
      ref={thumbElement}
      name={name}
      shape={shape}
      tall={tall}
      playMark={asVideo && !playing}
      pressed={canPlayInPlace ? playing : undefined}
      onTap={() => {
        if (opensSheet) phoneView.setOpen(true);
        else if (canPlayInPlace) setPlaying((now) => !now);
      }}
      {...(opensSheet ? { 'aria-haspopup': 'dialog' } : {})}
      onHover={(hovered) => canHover && asVideo && setPlaying(hovered)}
    >
      {media('thumb')}
    </MediaThumb>
  );

  const preview = <MediaPreview media={media('preview')} tall={tall} caption={caption} />;

  if (opensSheet) {
    return (
      <>
        {thumb}
        {phoneView.isOpen ? (
          <PhoneMediaView
            name={name}
            thumbElement={thumbElement}
            onOpenChange={phoneView.setOpen}
          >
            {preview}
          </PhoneMediaView>
        ) : null}
      </>
    );
  }
  if (opensOnTap) {
    return (
      <Popover open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <PopoverTrigger asChild>{thumb}</PopoverTrigger>
        <PopoverContent side="bottom" aria-label={name} className={PREVIEW_CARD_CLASS}>
          {preview}
        </PopoverContent>
      </Popover>
    );
  }
  if (!canHover) return thumb;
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
    setIsPreviewOpen(next);
  };
  return (
    <HoverCard
      open={isPreviewOpen}
      onOpenChange={openPreview}
      openDelay={300}
      closeDelay={80}
    >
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
  );
}
