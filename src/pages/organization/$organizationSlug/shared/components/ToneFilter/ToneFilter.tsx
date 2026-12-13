import { cn } from '@/lib/utils.ts';
import { Check } from '@/shared/icons/index.ts';

/** The tones a filter option wears (its dot and its count pill). */
export type FilterTone = 'lavender' | 'mint' | 'butter' | 'blush' | 'sky';

/**
 * The option's pastel, ringed in ink (the prototype's `data-fw-tabsdot`
 * "pastel": the tone fill with an inset 1.5px ink edge at 45%).
 */
const DOT: Record<FilterTone, string> = {
  lavender: 'bg-tone-lavender',
  mint: 'bg-tone-mint',
  butter: 'bg-tone-butter',
  blush: 'bg-tone-blush',
  sky: 'bg-tone-sky',
};

const PILL: Record<FilterTone | 'card' | 'glass', string> = {
  card: 'bg-card text-foreground',
  glass: 'bg-card/72 text-foreground',
  lavender: 'bg-tone-lavender text-tone-lavender-foreground',
  mint: 'bg-tone-mint text-tone-mint-foreground',
  butter: 'bg-tone-butter text-tone-butter-foreground',
  blush: 'bg-tone-blush text-tone-blush-foreground',
  sky: 'bg-tone-sky text-tone-sky-foreground',
};

/**
 * Classes for a `DropdownMenuRadioItem` drawn the design's way (the status
 * and recipient menus): no radio dot at the start — the option's own dot,
 * its count and a check at the end say which is on.
 */
export const TONE_FILTER_ITEM_CLASS =
  'min-h-10 gap-2.5 rounded-xl ps-3 pe-2 text-[0.84375rem] font-semibold data-[state=checked]:bg-muted data-[state=checked]:font-bold data-[state=checked]:ring-foreground data-[state=checked]:ring-[1.5px] data-[state=checked]:ring-inset [&>span:first-child]:hidden';

/** The menu body's classes. */
export const TONE_FILTER_CONTENT_CLASS = 'min-w-52 rounded-2xl p-1.5';

/** A filter option's coloured dot. */
export function ToneDot({ tone }: { tone: FilterTone }) {
  return (
    <span
      aria-hidden
      className={cn(
        'ring-foreground/45 size-2 shrink-0 rounded-full ring-[1.5px] ring-inset',
        DOT[tone],
      )}
    />
  );
}

/**
 * A filter option's count in its colour — or, on a tinted trigger, `card`
 * (a white pill) or `glass` (the prototype's see-through white/72 pill).
 */
export function ToneCount({
  tone,
  value,
}: {
  tone: FilterTone | 'card' | 'glass';
  value: string;
}) {
  return (
    <span
      data-slot="pill"
      className={cn(
        'rounded-full px-2 font-mono text-[0.71875rem] leading-5 font-semibold',
        PILL[tone],
      )}
    >
      {value}
    </span>
  );
}

/** The end-of-row check on the option that is on. */
export function ToneCheck({ on }: { on: boolean }) {
  return (
    <Check aria-hidden className={cn('size-3.5', on ? 'opacity-100' : 'opacity-0')} />
  );
}
