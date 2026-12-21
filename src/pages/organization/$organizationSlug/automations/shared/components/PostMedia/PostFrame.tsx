import { type ReactNode, useState } from 'react';

import { prefersReducedMotion } from '@/lib/animations/index.ts';
import { cn } from '@/lib/utils.ts';

import type { PickableMedia } from '../../account-media.ts';

/** Props for {@link PostFrame}. */
export interface PostFrameProps {
  /** The post: its picture (the still) and its video file; `null` shows `fallback`. */
  media: Pick<PickableMedia, 'picture' | 'videoUrl'> | null;
  /** Play the video in place of the still (muted, so the browser lets it start). */
  playing?: boolean;
  /** The video could not load — the caller stops offering Play. */
  onVideoError?: () => void;
  /** The picture could not load (the frame then shows `fallback`). */
  onPictureError?: () => void;
  pictureTestId?: string;
  videoTestId?: string;
  /** Load the picture at once (the phone preview's one post) instead of lazily (lists). */
  eager?: boolean;
  /** What shows with no picture, or once it fails to load. */
  fallback?: ReactNode;
  /** Size, corner radius and background of the frame (a neutral `bg-muted` by default). */
  className?: string;
  /** Overlays drawn over the media: the kind badge, the play button, a focus mark. */
  children?: ReactNode;
}

/**
 * A post in a square frame, its picture or video fit and centred inside (`object-contain`): a
 * 9:16 reel shows whole between neutral side bars, a 4:5 photo between narrower ones — never
 * cropped, never a tall box. The list row, the picker's tiles and the phone preview all draw a
 * post through it. With `playing` the video plays right there, muted, looping unless the reader
 * asked for less motion; it starts only on the user's own Play, never by itself.
 */
export function PostFrame({
  media,
  playing = false,
  onVideoError,
  onPictureError,
  pictureTestId,
  videoTestId,
  eager = false,
  fallback = null,
  className,
  children,
}: PostFrameProps) {
  // The failed address, not a flag: a new post's picture gets its own chance to load.
  const [failedPicture, setFailedPicture] = useState<string | null>(null);
  const picture =
    media?.picture && media.picture !== failedPicture ? media.picture : null;
  const video = playing ? (media?.videoUrl ?? null) : null;
  let content: ReactNode = fallback;
  if (video) {
    content = (
      <video
        key={video}
        src={video}
        poster={picture ?? undefined}
        autoPlay
        muted
        playsInline
        loop={!prefersReducedMotion()}
        preload="auto"
        onError={onVideoError}
        data-testid={videoTestId}
        className="size-full object-contain"
      >
        {/* Meta serves no caption file for a reel; its caption text shows with the post. */}
        <track kind="captions" />
      </video>
    );
  } else if (picture) {
    content = (
      <img
        src={picture}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => {
          setFailedPicture(picture);
          onPictureError?.();
        }}
        data-testid={pictureTestId}
        className="size-full object-contain"
      />
    );
  }
  return (
    <span
      data-slot="post-frame"
      data-playing={video ? true : undefined}
      className={cn(
        'bg-muted relative flex aspect-square items-center justify-center overflow-hidden',
        className,
      )}
    >
      {content}
      {children}
    </span>
  );
}
