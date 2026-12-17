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

/**
 * A post's real picture (its thumbnail), or a quiet neutral tile with the kind's icon when
 * Meta gives none or the picture fails to load — never a colour gradient.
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
  const [failed, setFailed] = useState(false);
  const Icon = media ? KIND_ICON[media.kind] : ImageIcon;
  if (media?.picture && !failed) {
    return (
      <img
        src={media.picture}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn('bg-muted object-cover', className)}
      />
    );
  }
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
