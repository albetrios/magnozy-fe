import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { isSafeExternalHttpsUrl } from '@/shared/auth/redirect-safety.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { ExternalLink, Heart, MessageCircle } from '@/shared/icons/index.ts';

import type { PickableMedia } from '../../../../shared/account-media.ts';
import {
  MediaKindBadge,
  postAspectClass,
  postMediaKindOf,
} from '../../../../shared/components/PostMedia/index.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { MediaPicture } from './MediaPicture.tsx';

/** The full post in the picker's popover: picture, caption, date, counts, "View on Instagram". */
export function MediaDetails({ media, label }: { media: PickableMedia; label: string }) {
  const { t } = useTranslation(BUILDER_NS);
  const { formatDate } = useLocaleFormat();
  return (
    <div className="flex w-64 flex-col gap-2.5" data-testid="builder-media-details">
      {media.videoUrl ? (
        <video
          src={media.videoUrl}
          poster={media.picture ?? undefined}
          controls
          playsInline
          preload="none"
          data-testid="builder-media-video"
          className={cn(
            'bg-muted mx-auto h-80 rounded-md object-cover',
            postAspectClass(media),
          )}
        >
          {/* Meta serves no caption file for a reel; its caption text shows with the post. */}
          <track kind="captions" />
        </video>
      ) : (
        <MediaPicture
          media={media}
          className={cn('mx-auto h-80 rounded-md', postAspectClass(media))}
          iconClassName="size-6"
        />
      )}
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <MediaKindBadge kind={postMediaKindOf(media)} />
          <span className="font-mono text-[0.6875rem] tracking-[.06em] uppercase">
            {label}
          </span>
        </span>
        {media.publishedAt ? (
          <time
            dateTime={media.publishedAt}
            className="text-muted-foreground text-[0.75rem]"
          >
            {formatDate(media.publishedAt, { dateStyle: 'medium' })}
          </time>
        ) : null}
      </div>
      <p className="text-foreground line-clamp-4 text-[0.8125rem] whitespace-pre-line">
        {media.caption ?? (
          <span className="text-muted-foreground">{t(KEYS.picker.noCaption)}</span>
        )}
      </p>
      {media.likes !== null || media.comments !== null ? (
        <p className="text-muted-foreground flex items-center gap-3 text-[0.75rem] font-semibold">
          {media.likes === null ? null : (
            <span className="inline-flex items-center gap-1">
              <Heart aria-hidden className="size-3.5" />
              {t(KEYS.picker.likes, { count: media.likes })}
            </span>
          )}
          {media.comments === null ? null : (
            <span className="inline-flex items-center gap-1">
              <MessageCircle aria-hidden className="size-3.5" />
              {t(KEYS.picker.comments, { count: media.comments })}
            </span>
          )}
        </p>
      ) : null}
      {isSafeExternalHttpsUrl(media.permalink) ? (
        <a
          href={media.permalink}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="builder-media-view"
          className="text-primary inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold underline-offset-2 hover:underline"
        >
          {t(KEYS.picker.view)}
          <ExternalLink aria-hidden className="size-3.5" />
        </a>
      ) : null}
    </div>
  );
}
