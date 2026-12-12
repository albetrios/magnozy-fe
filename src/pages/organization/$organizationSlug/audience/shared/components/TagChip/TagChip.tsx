import type { ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';

/**
 * One tag as a 24px chip in its tone (audience.md › Tags cell, the contact
 * drawer's tags). `children` goes after the name — the drawer's remove ×.
 */
export function TagChip({
  tag,
  tone,
  className,
  children,
}: {
  tag: string;
  tone: Tone;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      data-slot="pill"
      className={cn(
        'text-caption inline-flex h-6 max-w-40 items-center gap-1 rounded-full px-2.5 font-semibold',
        TONE_CLASSES[tone].surface,
        className,
      )}
    >
      <span className="truncate">{tag}</span>
      {children}
    </span>
  );
}
