import { useBlocker } from '@tanstack/react-router';
import { type ReactElement, type ReactNode, useState } from 'react';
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
import { useCanHover } from '@/shared/hooks/useCanHover/index.ts';
import { ImageIcon, Play } from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import { isVideoMedia } from './message-media.util.ts';

/** How a piece of media sits in the chat — the shape Instagram gives it in a DM. */
export type MessageMediaShape = 'photo' | 'story' | 'post';

/** The inline size per shape: a phone DM's photo, a story's tall frame, a post card's picture. */
const THUMB_CLASS: Record<MessageMediaShape, string> = {
  photo: 'aspect-4/3 w-60 rounded-2xl',
  story: 'aspect-9/16 w-30 rounded-xl',
  post: 'aspect-4/5 w-full',
};

/** The hover preview's size per shape (tall for stories and reels). */
const PREVIEW_CLASS = {
  tall: 'aspect-9/16 h-110',
  wide: 'max-h-110 w-90',
} as const;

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

type PreviewVariant = 'hover' | 'sheet';

/** The picture or the video itself: inline (`thumb`), or in one of the two previews. */
function MediaElement({
  url,
  asVideo,
  playing,
  variant,
  onError,
}: {
  url: string;
  asVideo: boolean;
  playing: boolean;
  variant: 'thumb' | PreviewVariant;
  onError: () => void;
}) {
  const { t } = useTranslation(INBOX_NS);
  if (!asVideo) {
    return (
      <img
        src={url}
        alt={variant === 'hover' ? '' : t(INBOX_KEYS.message.media)}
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

/** The larger preview: the media, when Meta still serves it, over the whole caption. */
function PreviewBody({
  media,
  caption,
  tall,
  variant,
}: {
  media: ReactNode;
  caption: string | null;
  tall: boolean;
  variant: PreviewVariant;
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
            variant === 'hover' ? 'max-h-36 overflow-y-auto px-3 py-2.5' : 'pt-3',
          )}
        >
          {caption}
        </p>
      ) : null}
    </>
  );
}

/** Where a pointer hovers: the thumb plays a video, and the preview opens beside the chat. */
function HoverMedia({
  caption,
  thumb,
  preview,
}: {
  caption: string | null;
  thumb: ReactElement;
  preview: ReactNode;
}) {
  return (
    <>
      <HoverCard openDelay={300} closeDelay={80}>
        <HoverCardTrigger asChild>{thumb}</HoverCardTrigger>
        <HoverCardContent
          side="right"
          align="center"
          sideOffset={12}
          className="flex w-auto max-w-95 flex-col gap-0 overflow-hidden p-0"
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

/** On a touch screen: a tap on the thumb or on the caption opens the preview in a sheet. */
function TouchMedia({
  shape,
  caption,
  thumb,
  preview,
  open,
  onOpenChange,
}: {
  shape: MessageMediaShape;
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
            {t(
              shape === 'post' ? INBOX_KEYS.message.sharedPost : INBOX_KEYS.message.media,
            )}
          </ResponsiveDialogTitle>
          <ResponsiveDialogBody>{preview}</ResponsiveDialogBody>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </>
  );
}

/** The play mark over a video that is not playing. */
function PlayMark() {
  return (
    <span className="absolute inset-0 flex items-center justify-center">
      <span
        data-slot="pill"
        className="bg-overlay/50 text-primary-foreground flex size-10 items-center justify-center rounded-full"
      >
        <Play className="size-4 fill-current" aria-hidden />
      </span>
    </span>
  );
}

/**
 * One picture or video in the chat, as Instagram shows it in a DM — her photo, the story she
 * answered or mentioned you in, the post or reel she shared with its caption — and a larger
 * preview: the picture, or the video playing muted on a loop, with the whole caption under it.
 * Resting the pointer on it shows the preview beside the chat; on a touch screen a tap opens it
 * in a sheet (Round 3 bug 14). Inline, a video shows its first frame and a play mark, and plays
 * while hovered. A link Meta no longer serves (they expire) shows a plain tile, whose preview is
 * the caption alone; a story link that turns out to be a video is played as one.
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
  /** A shared post's caption: two lines under it, whole in the preview. */
  caption?: string | null;
}) {
  const { t } = useTranslation(INBOX_NS);
  const canHover = useCanHover();
  const [asVideo, setAsVideo] = useState(() => isVideoMedia({ type, url }));
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const tall = shape === 'story' || (shape === 'post' && asVideo);
  const isVideoShown = asVideo && Boolean(url) && !failed;

  const media = (variant: 'thumb' | PreviewVariant) =>
    url && !failed ? (
      <MediaElement
        url={url}
        asVideo={asVideo}
        playing={playing}
        variant={variant}
        // A story link can be a video under an image-looking address: try it as one.
        onError={() => (asVideo ? setFailed(true) : setAsVideo(true))}
      />
    ) : null;
  const inline = media('thumb');
  const tileClass = cn(
    'bg-muted text-muted-foreground flex items-center justify-center gap-2 text-[0.75rem] font-semibold',
    THUMB_CLASS[shape],
    shape === 'post' && 'aspect-4/5',
  );
  const tile = (
    <>
      <ImageIcon className="size-4" aria-hidden />
      {t(INBOX_KEYS.message.media)}
    </>
  );
  // Nothing more to show than the tile itself.
  if (!inline && !caption) return <span className={tileClass}>{tile}</span>;

  const mediaClass = cn(
    'bg-muted relative block overflow-hidden',
    shape === 'post' ? 'w-full' : 'border-border border',
    THUMB_CLASS[shape],
    tall && shape === 'post' && 'aspect-9/16',
  );
  const onHover = (next: boolean) => canHover && isVideoShown && setPlaying(next);
  const onPress = () => {
    if (!canHover) setOpen(true);
    else if (isVideoShown) setPlaying((now) => !now);
  };
  const thumb = (
    <button
      type="button"
      data-slot="message-media"
      aria-label={t(INBOX_KEYS.message.media)}
      aria-haspopup={canHover ? undefined : 'dialog'}
      aria-pressed={canHover && isVideoShown ? playing : undefined}
      onClick={onPress}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      className={inline ? mediaClass : tileClass}
    >
      {inline ?? tile}
      {isVideoShown && !playing ? <PlayMark /> : null}
    </button>
  );
  const preview = (variant: PreviewVariant) => (
    <PreviewBody media={media(variant)} caption={caption} tall={tall} variant={variant} />
  );
  return canHover ? (
    <HoverMedia caption={caption} thumb={thumb} preview={preview('hover')} />
  ) : (
    <TouchMedia
      shape={shape}
      caption={caption}
      thumb={thumb}
      preview={preview('sheet')}
      open={open}
      onOpenChange={setOpen}
    />
  );
}
