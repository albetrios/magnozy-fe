import { type ComponentType, useState } from 'react';

import { cn } from '@/lib/utils.ts';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/shared/components/ui/hover-card.tsx';
import { useCanHover } from '@/shared/hooks/useCanHover/index.ts';

import { AUTOMATIONS_TEST_IDS as IDS } from '../../automations.constants.ts';
import type { PickableMedia } from '../../shared/account-media.ts';
import {
  MediaKindBadge,
  postAspectClass,
  postMediaKindOf,
  PostPlayer,
} from '../../shared/components/PostMedia/index.ts';
import { useIsScrolling } from '../../shared/hooks/useIsScrolling/index.ts';

/** Props for {@link RowThumb}. */
export interface RowThumbProps {
  rowId: string;
  /** The post the automation listens to, when loaded; `null` shows the way-to-start icon. */
  media: PickableMedia | null;
  icon: ComponentType<{ className?: string }>;
  /** The way-to-start tone's background, behind the icon (and a picture still loading). */
  toneClassName: string;
}

/**
 * The row's thumbnail: the post's picture (its `thumbnail_url`) when it listens to one post,
 * else the way-to-start icon, shaped as the post (a reel tall). Resting the pointer on the picture
 * (not scrolling past it) shows it large with its kind; its play
 * button opens a popover that plays the reel (or shows the photo) with "Open on Instagram".
 * It sits above the row's stretched "open" button.
 */
export function RowThumb({ rowId, media, icon: Icon, toneClassName }: RowThumbProps) {
  const canHover = useCanHover();
  const scrolling = useIsScrolling();
  const [failed, setFailed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const picture = failed ? null : (media?.picture ?? null);

  const tile = (
    <span
      className={cn(
        'text-foreground relative flex h-11 -rotate-3 items-center justify-center overflow-hidden rounded-md',
        picture && media ? postAspectClass(media) : 'w-11',
        toneClassName,
      )}
    >
      {picture ? (
        <img
          src={picture}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          data-testid={IDS.rowPicture(rowId)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <Icon aria-hidden className="size-4.5" />
      )}
      {picture && media ? (
        <span className="absolute inset-0 flex items-center justify-center">
          <PostPlayer
            media={media}
            testId={IDS.rowPlayer(rowId)}
            onOpenChange={(open) => {
              setPlaying(open);
              if (open) setHovered(false);
            }}
          />
        </span>
      ) : null}
    </span>
  );

  if (!(picture && media)) return <span aria-hidden>{tile}</span>;
  if (!canHover) return <div className="relative z-10">{tile}</div>;
  return (
    <div className="relative z-10">
      <HoverCard
        // A scroll hides the preview at once; a new one opens only once the pointer rests.
        open={hovered && !playing && !scrolling}
        onOpenChange={(open) => setHovered(open && !scrolling)}
        openDelay={250}
        closeDelay={100}
      >
        <HoverCardTrigger asChild>{tile}</HoverCardTrigger>
        <HoverCardContent side="right" align="start" className="relative w-auto p-2">
          <img
            src={picture}
            alt=""
            referrerPolicy="no-referrer"
            data-testid={IDS.rowPicturePreview(rowId)}
            className={cn(
              'bg-muted h-72 rounded-md object-cover',
              postAspectClass(media),
            )}
          />
          <MediaKindBadge
            kind={postMediaKindOf(media)}
            className="absolute start-4 top-4"
          />
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}
