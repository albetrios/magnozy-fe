import { cn } from '@/lib/utils.ts';

import type { IconProps } from './icon-types.ts';

/**
 * The design's pause: two thin upright strokes (prototype icon `pause`, H:5053 —
 * `M9 5v14`, `M15 5v14`). Lucide's `pause` draws two outlined bars instead, so the
 * paused status mood and the brand carousel's control draw this one. Stroked with
 * `currentColor` at Lucide's weight, so it sits beside Lucide glyphs.
 */
export function PauseGlyph({ className, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', className)}
      {...props}
    >
      <path d="M9 5v14" />
      <path d="M15 5v14" />
    </svg>
  );
}
