import { useState } from 'react';

import { cn } from '@/lib/utils.ts';
import { Copy, ImageIcon, Play } from '@/shared/icons/index.ts';

import type { PickableMedia } from '../../../../shared/account-media.ts';

const KIND_ICON = {
  reel: Play,
  carousel: Copy,
  photo: ImageIcon,
  story: ImageIcon,
} as const;

/** A quiet neutral tile with the kind's icon — for a post Meta gives no picture for. */
export function MediaPictureFallback({
  media,
  className,
  iconClassName,
}: {
  media: PickableMedia | null;
  className?: string;
  iconClassName?: string;
}) {
  const Icon = media ? KIND_ICON[media.kind] : ImageIcon;
  return (
    <span
      aria-hidden
      className={cn(
        'bg-muted text-muted-foreground flex items-center justify-center',
        className,
      )}
    >
      <Icon className={cn('size-4', iconClassName)} />
    </span>
  );
}

/**
 * A post's real picture (its thumbnail), or {@link MediaPictureFallback} when Meta gives none
 * or the picture fails to load — never a colour gradient.
 */
export function MediaPicture({
  media,
  className,
  iconClassName,
}: {
  media: PickableMedia | null;
  className?: string;
  iconClassName?: string;
}) {
  // The failed address, not a flag: a new link gets its own chance to load.
  const [failedPicture, setFailedPicture] = useState<string | null>(null);
  const picture = media?.picture ?? null;
  if (picture && picture !== failedPicture) {
    return (
      <img
        src={picture}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailedPicture(picture)}
        className={cn('bg-muted object-cover', className)}
      />
    );
  }
  return (
    <MediaPictureFallback
      media={media}
      className={className}
      iconClassName={iconClassName}
    />
  );
}
