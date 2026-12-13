import { cn } from '@/lib/utils.ts';
import { Check } from '@/shared/icons/index.ts';

/** The tones a filter option wears (its dot and its count pill). */
export type FilterTone = 'lavender' | 'mint' | 'butter' | 'blush' | 'sky';

const DOT: Record<FilterTone, string> = {
  lavender: 'bg-tone-lavender-dot',
  mint: 'bg-tone-mint-dot',
  butter: 'bg-tone-butter-dot',
  blush: 'bg-tone-blush-dot',
  sky: 'bg-tone-sky-dot',
};

const PILL: Record<FilterTone | 'card', string> = {
  card: 'bg-card text-foreground',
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
  'min-h-9 gap-2.5 rounded-xl ps-3 pe-3 text-[0.84375rem] font-semibold data-[state=checked]:ring-foreground data-[state=checked]:ring-[1.5px] data-[state=checked]:ring-inset [&>span:first-child]:hidden';

/** The menu body's classes. */
export const TONE_FILTER_CONTENT_CLASS = 'min-w-52 rounded-2xl p-1.5';

/** A filter option's coloured dot. */
export function ToneDot({ tone }: { tone: FilterTone }) {
  return <span aria-hidden className={cn('size-2 shrink-0 rounded-full', DOT[tone])} />;
}

/**
 * A filter option's count in its colour — or, on a tinted trigger, `card`:
 * the white pill the prototype puts the shown count in.
 */
export function ToneCount({ tone, value }: { tone: FilterTone | 'card'; value: string }) {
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
