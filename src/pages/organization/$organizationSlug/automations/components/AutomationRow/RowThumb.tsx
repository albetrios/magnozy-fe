import { type ComponentType, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/shared/components/ui/hover-card.tsx';
import { useCanHover } from '@/shared/hooks/useCanHover/index.ts';
import { ExternalLink, Play } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import type { PickableMedia } from '../../shared/account-media.ts';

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
 * else the way-to-start icon. Hovering the picture shows it large; its play button opens the
 * post on Instagram in a new tab. It sits above the row's stretched "open" button.
 */
export function RowThumb({ rowId, media, icon: Icon, toneClassName }: RowThumbProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const canHover = useCanHover();
  const [failed, setFailed] = useState(false);
  const picture = failed ? null : (media?.picture ?? null);
  const permalink = media?.permalink ?? null;
  const LinkIcon = media?.isVideo || media?.kind === 'reel' ? Play : ExternalLink;

  const tile = (
    <span
      className={cn(
        'text-foreground relative flex size-11 -rotate-3 items-center justify-center overflow-hidden rounded-md',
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
      {picture && permalink ? (
        <a
          href={permalink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t(KEYS.row.openPost)}
          title={t(KEYS.row.openPost)}
          data-testid={IDS.rowPostLink(rowId)}
          className="bg-foreground/0 hover:bg-foreground/30 focus-visible:outline-ring absolute inset-0 flex items-center justify-center transition-colors focus-visible:outline-2"
        >
          <span
            data-slot="pill"
            className="bg-foreground/60 text-background flex size-5 items-center justify-center rounded-full"
          >
            <LinkIcon aria-hidden className="size-3" />
          </span>
        </a>
      ) : null}
    </span>
  );

  if (!picture) return <span aria-hidden>{tile}</span>;
  return (
    <div className="relative z-10">
      {canHover ? (
        <HoverCard openDelay={200} closeDelay={100}>
          <HoverCardTrigger asChild>{tile}</HoverCardTrigger>
          <HoverCardContent side="right" align="start" className="w-auto p-2">
            <img
              src={picture}
              alt=""
              referrerPolicy="no-referrer"
              data-testid={IDS.rowPicturePreview(rowId)}
              className="bg-muted aspect-square w-56 rounded-md object-cover"
            />
          </HoverCardContent>
        </HoverCard>
      ) : (
        tile
      )}
    </div>
  );
}
