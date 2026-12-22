import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/shared/components/ui/hover-card.tsx';
import { useCanHover } from '@/shared/hooks/useCanHover/index.ts';
import { ImageIcon, Play } from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS } from '../../../inbox.constants.ts';
import { isVideoMedia } from './message-media.util.ts';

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

/**
 * One picture or video in the chat, as Instagram shows it in a DM — her photo, the story she
 * answered or mentioned you in, the post or reel she shared — and, resting the pointer on it, a
 * larger preview beside the chat (no modal): the picture, or the video playing muted on a loop,
 * with the whole caption under it. Inline, a video shows its first frame and a play mark, and plays
 * while hovered. On a touch screen a tap plays or pauses it in place. A link Meta no longer serves
 * (they expire) shows a plain tile; a story link that turns out to be a video is played as one.
 */
export function MessageMedia({
  type,
  url,
  shape,
  caption = null,
}: {
  /** Meta's attachment type (`image`, `video`, `ig_reel`, `story_mention`…). */
  type: string;
  url: string | null;
  shape: MessageMediaShape;
  /** A shared post's caption, shown whole in the preview. */
  caption?: string | null;
}) {
  const { t } = useTranslation(INBOX_NS);
  const canHover = useCanHover();
  const [asVideo, setAsVideo] = useState(() => isVideoMedia({ type, url }));
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const tall = shape === 'story' || (shape === 'post' && asVideo);

  if (!url || failed) {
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

  const media = (variant: 'thumb' | 'preview') =>
    asVideo ? (
      <video
        src={url}
        muted
        loop
        playsInline
        preload="metadata"
        autoPlay={variant === 'preview' || playing}
        onError={() => setFailed(true)}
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
        alt={variant === 'thumb' ? t(INBOX_KEYS.message.media) : ''}
        loading="lazy"
        referrerPolicy="no-referrer"
        // A story link can be a video under an image-looking address: try it as one.
        onError={() => (asVideo ? setFailed(true) : setAsVideo(true))}
        className="size-full object-cover"
      />
    );

  const thumb = (
    <button
      type="button"
      data-slot="message-media"
      aria-label={t(INBOX_KEYS.message.media)}
      aria-pressed={asVideo ? playing : undefined}
      onClick={() => asVideo && setPlaying((now) => !now)}
      onPointerEnter={() => canHover && asVideo && setPlaying(true)}
      onPointerLeave={() => canHover && asVideo && setPlaying(false)}
      className={cn(
        'bg-muted relative block overflow-hidden',
        shape === 'post' ? 'w-full' : 'border-border border',
        THUMB_CLASS[shape],
        tall && shape === 'post' && 'aspect-9/16',
      )}
    >
      {media('thumb')}
      {asVideo && !playing ? (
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

  if (!canHover) return thumb;
  return (
    <HoverCard openDelay={300} closeDelay={80}>
      <HoverCardTrigger asChild>{thumb}</HoverCardTrigger>
      <HoverCardContent
        side="right"
        align="center"
        sideOffset={12}
        className="flex w-auto max-w-95 flex-col gap-0 overflow-hidden p-0"
      >
        <span
          className={cn(
            'bg-muted block overflow-hidden',
            tall ? PREVIEW_CLASS.tall : PREVIEW_CLASS.wide,
          )}
        >
          {media('preview')}
        </span>
        {caption ? (
          <p
            dir="auto"
            className="max-h-36 overflow-y-auto px-3 py-2.5 text-[0.8125rem] leading-relaxed wrap-anywhere whitespace-pre-wrap"
          >
            {caption}
          </p>
        ) : null}
      </HoverCardContent>
    </HoverCard>
  );
}
