import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Clapperboard, Copy, ImageIcon, Play, Video } from '@/shared/icons/index.ts';

import { AUTOMATIONS_NS, POST_MEDIA_KEYS as KEYS } from '../../automations-i18n.ts';
import type { PostMediaKind } from './post-media.model.ts';

const KIND_ICON = {
  reel: Clapperboard,
  video: Video,
  carousel: Copy,
  photo: ImageIcon,
  story: Play,
} as const;

/** A post's kind as a small labelled pill — "Reel", "Video", "Carousel", "Photo", "Story". */
export function MediaKindBadge({
  kind,
  className,
}: {
  kind: PostMediaKind;
  className?: string;
}) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const Icon = KIND_ICON[kind];
  return (
    <span
      data-slot="pill"
      data-kind={kind}
      className={cn(
        'bg-foreground/70 text-background inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.625rem] leading-none font-semibold',
        className,
      )}
    >
      <Icon aria-hidden className="size-2.5" />
      {t(KEYS.kind(kind))}
    </span>
  );
}
