import type { ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';
import { type AppIcon, X } from '@/shared/icons/index.ts';

/** The pastel of a notice's tile (the prototype's `n.bg`, H:8088–8091). */
export type NoticeTone = 'blush' | 'butter' | 'lavender' | 'mint';

const TILE_TONE: Record<NoticeTone, string> = {
  blush: 'bg-tone-blush text-tone-blush-foreground',
  butter: 'bg-tone-butter text-tone-butter-foreground',
  lavender: 'bg-tone-lavender text-tone-lavender-foreground',
  mint: 'bg-tone-mint text-tone-mint-foreground',
};

/** The entrance stagger, 70ms a pill (the stack holds at most three). */
const STAGGER = ['', '[animation-delay:70ms]', '[animation-delay:140ms]'] as const;

/**
 * One night pill of the shell's notice stack (shell.md › System banner, H:2956–2975): the night
 * surface, a 38px pastel tile with its icon (rotated −5°, or 4° for every second pill), a title
 * and a sub line, then an optional action. `role="status"`; enters with `notice-in`, staggered
 * by `index` × 70ms. Publishes its height through `data-slot="notice-pill"` so a floating action
 * rises above it on a phone.
 */
export function NoticePill({
  icon: Icon,
  tone,
  title,
  sub,
  action,
  index = 0,
  testId,
  state,
  dismiss,
}: {
  icon: AppIcon;
  tone: NoticeTone;
  title: string;
  sub: string;
  action?: ReactNode;
  /** Its place in the stack: tilts the tile and staggers the entrance. */
  index?: number;
  testId?: string;
  state?: string;
  /** The 40px "Dismiss notice" × after the action (H:2965), for a notice the person may hide. */
  dismiss?: { label: string; onDismiss: () => void; testId?: string };
}) {
  return (
    <output
      data-slot="notice-pill"
      data-testid={testId}
      data-state={state}
      className={cn(
        'bg-night text-night-foreground border-night-foreground/15 animate-notice-in pointer-events-auto flex min-h-14 w-full max-w-160 items-center gap-3 rounded-3xl border p-2 shadow-(--elevation-dialog)',
        STAGGER[Math.min(index, STAGGER.length - 1)],
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-9.5 flex-none items-center justify-center rounded-xl',
          index % 2 ? 'rotate-4' : '-rotate-5',
          TILE_TONE[tone],
        )}
      >
        <Icon className="size-4.25" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-body leading-snug font-bold">{title}</span>
        <span className="text-night-foreground/75 text-caption mt-px leading-snug">
          {sub}
        </span>
      </span>
      {action}
      {dismiss ? (
        <button
          type="button"
          aria-label={dismiss.label}
          title={dismiss.label}
          data-slot="pill"
          data-testid={dismiss.testId}
          onClick={dismiss.onDismiss}
          className="text-night-foreground/70 hover:bg-night-foreground/12 hover:text-night-foreground flex size-10 flex-none items-center justify-center rounded-full transition-colors"
        >
          <X aria-hidden className="size-4" />
        </button>
      ) : null}
    </output>
  );
}
