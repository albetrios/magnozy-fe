import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Info } from '@/shared/icons/index.ts';

import type { PickableMedia } from '../../../../shared/account-media.ts';
import {
  MediaKindBadge,
  PostFrame,
  postMediaKindOf,
  PostPlayToggle,
  usePostPlayback,
} from '../../../../shared/components/PostMedia/index.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { MediaDetails } from './MediaDetails.tsx';
import { MediaPictureFallback } from './MediaPicture.tsx';

/** Props for {@link MediaTile}. */
export interface MediaTileProps {
  media: PickableMedia;
  label: string;
  /** The radio group's name (one per grid). */
  name: string;
  picked: boolean;
  onPick: () => void;
  testId: string;
  /** The list is scrolling: a playing preview stops, and none starts. */
  scrolling?: boolean;
}

/**
 * One post, reel or story in the picker: a fixed square with its still picture fit and centred
 * (a reel whole between side bars, as the list draws it), its kind and its date, ringed when
 * picked. Nothing plays or pops up on hover, so scrolling the grid stays calm: a reel's small
 * Play button plays it inline in the same square (stopped by any scroll), and the (i) button
 * opens the full post (picture, caption, counts, "View on Instagram").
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
  const playback = usePostPlayback(media, { hold: scrolling });
  const inputId = `${name}-${media.id}`;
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
          className="peer sr-only"
        />
        <label
          data-testid={testId}
          htmlFor={inputId}
          className={cn(
            'peer-focus-visible:outline-ring peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
            'block size-28 cursor-pointer overflow-hidden rounded-md',
            picked && 'ring-primary ring-offset-card ring-2 ring-offset-2',
          )}
        >
          {/* A fixed square for every kind: the grid never reflows as a reel plays. */}
          <PostFrame
            media={media}
            playing={playback.playing}
            onVideoError={playback.onVideoError}
            videoTestId={`${testId}-video`}
            fallback={<MediaPictureFallback media={media} className="size-full" />}
            className="size-full"
          >
            <MediaKindBadge
              kind={postMediaKindOf(media)}
              className="absolute start-1 bottom-1 z-[1]"
            />
          </PostFrame>
        </label>
        {playback.canPlay ? (
          <PostPlayToggle
            playing={playback.playing}
            onToggle={playback.toggle}
            name={label}
            testId={`${testId}-play`}
            className="absolute end-0.5 top-0.5"
          />
        ) : null}
        <Popover>
          <PopoverTrigger
            aria-label={t(KEYS.picker.details, { label })}
            title={t(KEYS.picker.details, { label })}
            data-testid={`${testId}-info`}
            data-slot="pill"
            className="bg-background/90 text-foreground border-border focus-visible:outline-ring absolute end-1 bottom-1 flex size-6 items-center justify-center rounded-full border focus-visible:outline-2 focus-visible:outline-offset-1"
          >
            <Info aria-hidden className="size-3.5" />
          </PopoverTrigger>
          <PopoverContent side="top" className="w-auto p-3">
            <MediaDetails media={media} label={label} />
          </PopoverContent>
        </Popover>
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
