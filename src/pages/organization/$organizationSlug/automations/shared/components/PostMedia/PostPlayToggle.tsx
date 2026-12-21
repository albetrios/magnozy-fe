import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { PauseGlyph, Play } from '@/shared/icons/index.ts';

import { AUTOMATIONS_NS, POST_MEDIA_KEYS as KEYS } from '../../automations-i18n.ts';

/** Props for {@link PostPlayToggle}. */
export interface PostPlayToggleProps {
  playing: boolean;
  onToggle: () => void;
  testId: string;
  /**
   * `cover` spans the whole frame (tap anywhere to play or pause, the phone preview);
   * `corner` is a small round button (the picker's tiles, where a tap on the tile picks it).
   */
  variant?: 'cover' | 'corner';
  /** The post's name, so each tile's button says which post it plays ("Play Reel 3"). */
  name?: string;
  className?: string;
}

/**
 * Play / Pause for a {@link PostFrame}'s inline video — never a popup. Its name follows the
 * state ("Play the video" ↔ "Pause the video"); while the video plays, the cover variant's
 * glyph fades out of the way and comes back on hover or keyboard focus.
 */
export function PostPlayToggle({
  playing,
  onToggle,
  testId,
  variant = 'corner',
  name,
  className,
}: PostPlayToggleProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  let label = t(playing ? KEYS.pause : KEYS.play);
  if (name) label = t(playing ? KEYS.pauseNamed : KEYS.playNamed, { label: name });
  const Icon = playing ? PauseGlyph : Play;
  const cover = variant === 'cover';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-testid={testId}
      data-playing={playing || undefined}
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
      className={cn(
        'group/play focus-visible:outline-ring flex items-center justify-center focus-visible:outline-2',
        cover
          ? 'absolute inset-0 z-[2] cursor-pointer focus-visible:-outline-offset-4'
          : 'size-7 focus-visible:outline-offset-1',
        className,
      )}
    >
      <span
        aria-hidden
        data-slot="pill"
        className={cn(
          'bg-foreground/60 text-background group-hover/play:bg-foreground/80 flex items-center justify-center rounded-full backdrop-blur-sm transition-[opacity,background-color,transform] motion-safe:group-hover/play:scale-105',
          cover ? 'size-12' : 'size-7',
          cover &&
            playing &&
            'opacity-0 group-hover/play:opacity-100 group-focus-visible/play:opacity-100',
        )}
      >
        <Icon className={cover ? 'size-5' : 'size-3'} />
      </span>
    </button>
  );
}
