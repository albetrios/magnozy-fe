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
  PostFrame,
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
 * else the way-to-start icon — always a square, the post fit and centred in it (a reel whole
 * between side bars, never a tall box). Resting the pointer on the picture (not scrolling past
 * it) shows it large, still square, with its kind; its play
 * button opens a popover that plays the reel (or shows the photo) with "Open on Instagram".
 * It sits above the row's stretched "open" button.
 */
export function RowThumb({ rowId, media, icon: Icon, toneClassName }: RowThumbProps) {
  const canHover = useCanHover();
  const scrolling = useIsScrolling();
  // The failed address, not a flag: a new link gets its own chance to load.
  const [failedPicture, setFailedPicture] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const picture =
    media?.picture && media.picture !== failedPicture ? media.picture : null;

  const tile =
    picture && media ? (
      <span className="block -rotate-3">
        <PostFrame
          media={media}
          onPictureError={() => setFailedPicture(picture)}
          pictureTestId={IDS.rowPicture(rowId)}
          className="size-11 rounded-md"
        >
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
        </PostFrame>
      </span>
    ) : (
      <span
        className={cn(
          'text-foreground relative flex size-11 -rotate-3 items-center justify-center overflow-hidden rounded-md',
          toneClassName,
        )}
      >
        <Icon aria-hidden className="size-4.5" />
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
          <PostFrame
            media={media}
            eager
            pictureTestId={IDS.rowPicturePreview(rowId)}
            className="h-72 w-72 rounded-md"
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
