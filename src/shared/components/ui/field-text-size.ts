import { cn } from '@/lib/utils.ts';

/**
 * A text field's default type size: 14px, 16px below `md` (iOS zooms into a
 * field under 16px). A caller that names its own size (`text-base`,
 * `text-field`, `text-[15px]`) gets it on EVERY viewport — the responsive
 * default is dropped instead of left behind as a `max-md:` step that
 * tailwind-merge cannot see past (the sign-in field rendered 13.5px on a
 * desktop while its className asked for 16px).
 */
const DEFAULT_FIELD_TEXT = 'text-sm max-md:text-base';

/** Sentinel no caller writes: it survives the merge only when `className` names no size. */
const SIZE_PROBE = 'text-[1px]';

export function fieldTextSize(className: string | undefined): string {
  return cn(SIZE_PROBE, className).split(' ').includes(SIZE_PROBE)
    ? DEFAULT_FIELD_TEXT
    : '';
}
