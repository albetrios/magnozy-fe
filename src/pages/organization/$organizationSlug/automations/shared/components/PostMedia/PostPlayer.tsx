import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { isSafeExternalHttpsUrl } from '@/shared/auth/redirect-safety.ts';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover.tsx';
import { ExternalLink, Maximize, Play } from '@/shared/icons/index.ts';

import type { PickableMedia } from '../../account-media.ts';
import { AUTOMATIONS_NS, POST_MEDIA_KEYS as KEYS } from '../../automations-i18n.ts';
import { MediaKindBadge } from './MediaKindBadge.tsx';
import { isPlayable, postAspectClass, postMediaKindOf } from './post-media.model.ts';

/** Props for {@link PostPlayer}. */
export interface PostPlayerProps {
  media: PickableMedia;
  /** Test id of the button; the popover's parts add `-video`, `-picture`, `-open`. */
  testId: string;
  /** `sm` over a list thumbnail, `lg` over the phone preview's post. */
  size?: 'sm' | 'lg';
  onOpenChange?: (open: boolean) => void;
}

/** The video, or the picture when there is no video or it cannot play. */
function PlayerMedia({ media, testId }: { media: PickableMedia; testId: string }) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const [failed, setFailed] = useState(false);
  if (media.videoUrl && !failed) {
    return (
      <video
        src={media.videoUrl}
        poster={media.picture ?? undefined}
        controls
        autoPlay
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
        data-testid={`${testId}-video`}
        className="bg-muted aspect-[9/16] max-h-[60vh] w-60 rounded-md object-contain"
      >
        {/* Meta serves no caption file for a reel; its caption text shows with the post. */}
        <track kind="captions" />
      </video>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {media.picture ? (
        <img
          src={media.picture}
          alt=""
          referrerPolicy="no-referrer"
          data-testid={`${testId}-picture`}
          className={cn('bg-muted w-60 rounded-md object-cover', postAspectClass(media))}
        />
      ) : null}
      {isPlayable(media) ? (
        <p className="text-muted-foreground w-60 text-[0.75rem]">{t(KEYS.noVideo)}</p>
      ) : null}
    </div>
  );
}

/**
 * The round button over a post's picture: "Play" for a reel or video, "See it larger" for a
 * photo or carousel. It opens a popover that plays the video right there (or shows the picture
 * large), with the post's kind and "Open on Instagram" (a new tab).
 */
export function PostPlayer({
  media,
  testId,
  size = 'sm',
  onOpenChange,
}: PostPlayerProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const playable = isPlayable(media);
  const label = t(playable ? KEYS.play : KEYS.view);
  const Icon = playable ? Play : Maximize;
  return (
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger
        aria-label={label}
        title={t(playable ? KEYS.playTip : KEYS.viewTip)}
        data-testid={testId}
        data-slot="pill"
        className={cn(
          'bg-foreground/60 text-background hover:bg-foreground/80 focus-visible:outline-ring flex items-center justify-center rounded-full transition-[background-color,transform] hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2',
          size === 'sm' ? 'size-5' : 'size-12',
        )}
      >
        <Icon aria-hidden className={size === 'sm' ? 'size-2.5' : 'size-5'} />
      </PopoverTrigger>
      <PopoverContent
        side="right"
        align="start"
        className="flex w-auto flex-col gap-2.5 p-3"
      >
        <PlayerMedia media={media} testId={testId} />
        <div className="flex items-center justify-between gap-3">
          <MediaKindBadge kind={postMediaKindOf(media)} />
          {isSafeExternalHttpsUrl(media.permalink) ? (
            <a
              href={media.permalink}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`${testId}-open`}
              className="text-primary inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold underline-offset-2 hover:underline"
            >
              {t(KEYS.open)}
              <ExternalLink aria-hidden className="size-3.5" />
            </a>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
