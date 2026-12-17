import { useState } from 'react';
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
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Check, Info } from '@/shared/icons/index.ts';

import type { PickableMedia } from '../../../../shared/account-media.ts';
import {
  MediaKindBadge,
  postAspectClass,
  postMediaKindOf,
} from '../../../../shared/components/PostMedia/index.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { MediaDetails } from './MediaDetails.tsx';
import { MediaPicture } from './MediaPicture.tsx';

/** Props for {@link MediaTile}. */
export interface MediaTileProps {
  media: PickableMedia;
  label: string;
  /** The radio group's name (one per grid). */
  name: string;
  picked: boolean;
  onPick: () => void;
  testId: string;
  /** The list is scrolling: hold the hover card back (and close an open one). */
  scrolling?: boolean;
}

/**
 * One post, reel or story in the picker: its real picture in the post's own shape (a reel
 * tall, a photo 4:5), its kind and its date, ringed with a check when picked. Resting the
 * pointer on it (not scrolling past) or keyboard focus opens the full post (picture, caption,
 * counts, "View on Instagram"); on a touch screen the (i) button does.
 */
export function MediaTile({
  media,
  label,
  name,
  picked,
  onPick,
  testId,
  scrolling = false,
}: MediaTileProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { formatDate } = useLocaleFormat();
  const canHover = useCanHover();
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const inputId = `${name}-${media.id}`;
  const tile = (
    <label
      data-testid={testId}
      htmlFor={inputId}
      className={cn(
        '[:focus-visible+&]:outline-ring [:focus-visible+&]:outline-2 [:focus-visible+&]:outline-offset-2',
        'relative block h-28 cursor-pointer overflow-hidden rounded-xl',
        postAspectClass(media),
        picked && 'ring-primary ring-offset-card ring-2 ring-offset-2',
      )}
    >
      {/* Absolute badges first: the picture is not positioned, so they still paint over it. */}
      <MediaKindBadge
        kind={postMediaKindOf(media)}
        className="absolute start-1 bottom-1 z-[1]"
      />
      {picked ? (
        <span
          aria-hidden
          data-slot="pill"
          className="bg-primary text-primary-foreground absolute end-1 top-1 z-[1] flex size-5 items-center justify-center rounded-full"
        >
          <Check className="size-3" />
        </span>
      ) : null}
      <MediaPicture media={media} className="size-full" />
    </label>
  );
  return (
    <div className="flex flex-col gap-1">
      <div className="relative">
        <input
          id={inputId}
          type="radio"
          name={name}
          value={media.id}
          checked={picked}
          aria-label={label}
          onChange={onPick}
          onFocus={(event) => setFocused(event.currentTarget.matches(':focus-visible'))}
          onBlur={() => setFocused(false)}
          className="sr-only"
        />
        {canHover ? (
          <HoverCard
            open={(hovered && !scrolling) || focused}
            onOpenChange={(open) => setHovered(open && !scrolling)}
            openDelay={250}
            closeDelay={100}
          >
            <HoverCardTrigger asChild>{tile}</HoverCardTrigger>
            <HoverCardContent side="top" className="w-auto p-3">
              <MediaDetails media={media} label={label} />
            </HoverCardContent>
          </HoverCard>
        ) : (
          <>
            {tile}
            <Popover>
              <PopoverTrigger
                aria-label={t(KEYS.picker.details, { label })}
                data-testid={`${testId}-info`}
                data-slot="pill"
                className="bg-background/90 text-foreground border-border absolute end-1 bottom-1 flex size-6 items-center justify-center rounded-full border"
              >
                <Info aria-hidden className="size-3.5" />
              </PopoverTrigger>
              <PopoverContent side="top" className="w-auto p-3">
                <MediaDetails media={media} label={label} />
              </PopoverContent>
            </Popover>
          </>
        )}
      </div>
      {media.publishedAt ? (
        <time
          dateTime={media.publishedAt}
          data-testid={`${testId}-date`}
          className="text-muted-foreground text-[0.6875rem] leading-none"
        >
          {formatDate(media.publishedAt, { day: 'numeric', month: 'short' })}
        </time>
      ) : null}
    </div>
  );
}
