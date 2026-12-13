import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';

/** A pill's paint: a tone, `neutral` (`bg-muted`) or `inverse` (the dark ink pill). */
export type PillTone = Tone | 'neutral' | 'inverse';

/** The two surfaces that are not tones — every tone comes from `TONE_CLASSES`. */
const PLAIN_SURFACES = {
  neutral: 'bg-muted text-muted-foreground-strong',
  inverse: 'bg-primary text-primary-foreground',
} as const;

/**
 * 24px status pills in tables (the design's status chip, `fwStatusChip`:
 * 12px/700, 10px inset, a 1px ink-at-16% edge, an 8px dot), 22px pills in person cards
 * (kind, tags, consent; 11.5px/500) and 18px pills inside calendar
 * blocks (service and status; 10.5px/500).
 */
const PILL_SIZES = {
  xs: 'h-4.5 gap-1 px-1.75 text-tiny',
  sm: 'h-5.5 gap-1 px-2 text-caption',
  md: 'h-6 gap-1.5 border border-foreground/16 px-2.5 text-xs font-bold',
} as const;

/** Props for {@link TonePill}: the tone, the size, and an optional dot or icon. */
export interface TonePillProps extends ComponentProps<'span'> {
  tone: PillTone;
  size?: keyof typeof PILL_SIZES;
  /**
   * A 6px dot before the label (statuses; 8px on `md`): in the pill's ink,
   * `'tone'` — the tone's own dot colour, as the Events status pills draw it —
   * or `'ring'`, the hollow 1.5px ink ring the design gives a draft
   * (prototype `[data-fw-spill][data-k="draft"]::before`).
   */
  dot?: boolean | 'tone' | 'ring';
  /** A leading icon — 12px unless the icon carries its own `size-*`. */
  icon?: ReactNode;
}

/** The dot's paint: a hollow ink ring, the tone's own dot colour, or the pill's ink. */
function dotPaint(dot: true | 'tone' | 'ring', tone: PillTone): string {
  if (dot === 'ring') return 'border-[1.5px] border-current bg-transparent';
  if (dot === 'tone' && tone !== 'neutral' && tone !== 'inverse')
    return TONE_CLASSES[tone].dot;
  return 'bg-current';
}

/**
 * A label on a tinted pill — status, kind, tag or consent — in a section tone.
 * The label takes its own direction (`dir="auto"`); the pill keeps the page's.
 */
export function TonePill({
  tone,
  size = 'md',
  dot = false,
  icon,
  className,
  children,
  ...props
}: TonePillProps) {
  const surface =
    tone === 'neutral' || tone === 'inverse'
      ? PLAIN_SURFACES[tone]
      : TONE_CLASSES[tone].surface;
  return (
    <span
      data-slot="pill"
      data-tone={tone}
      className={cn(
        'inline-flex w-fit max-w-full min-w-0 shrink-0 items-center rounded-full font-medium whitespace-nowrap',
        PILL_SIZES[size],
        // After the size: a text size resets the line height (line-height 1).
        'leading-none',
        surface,
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn(
            'size-1.5 shrink-0 rounded-full',
            size === 'md' && 'size-2',
            dotPaint(dot, tone),
          )}
        />
      ) : null}
      {icon ? (
        <span
          aria-hidden="true"
          className="flex shrink-0 [&_svg:not([class*='size-'])]:size-3"
        >
          {icon}
        </span>
      ) : null}
      {/* The label in its own direction — a Latin tag or service keeps its
          punctuation in place on a right-to-left page — while the dot and the
          icon stay at the page's start. */}
      <span dir="auto" className="min-w-0 truncate">
        {children}
      </span>
    </span>
  );
}
