import type { ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import type { AppIcon } from '@/shared/icons/index.ts';

/**
 * The timeline node per section (prototype `[data-fw-jnode]`): a 34px tile,
 * 1.5px ink edge, in the section's colour and tilt — Who gets it butter,
 * the messages and the summary lilac (+4°), When it goes out mint (−4°).
 */
export type EditorStepNode = 'start' | 'middle' | 'step';

const NODE_LOOK: Readonly<Record<EditorStepNode, { tone: Tone; tilt: string }>> = {
  start: { tone: 'butter', tilt: '-rotate-4' },
  middle: { tone: 'lavender', tilt: 'rotate-4' },
  step: { tone: 'mint', tilt: '-rotate-4' },
};

/** A section's error line (13px 600 danger, `role="alert"`), placed where the design puts it. */
export function EditorStepError({ error }: { error?: string | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-destructive text-caption font-semibold">
      {error}
    </p>
  );
}

/**
 * One section of the editor (broadcast-editor.md › Regions): a timeline node
 * with its icon, the title and description, the body, and — once shown — the
 * section's error as an alert under the title. A section whose error belongs
 * lower (under the count panel, under the date and time) leaves `error` out
 * and places an {@link EditorStepError} itself.
 */
export function EditorStep({
  id,
  node = 'step',
  icon: Icon,
  title,
  badge,
  description,
  error,
  children,
}: {
  id: string;
  /** The node's colour and tilt (default the mint step). */
  node?: EditorStepNode;
  icon: AppIcon;
  title: string;
  badge?: string;
  description?: string;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`} id={id} className="relative flex gap-3 pb-7">
      <div aria-hidden="true" className="flex flex-col items-center">
        <span
          data-node={node}
          className={cn(
            'border-foreground grid size-8.5 flex-none place-items-center rounded-md border-[1.5px]',
            TONE_CLASSES[NODE_LOOK[node].tone].surface,
            NODE_LOOK[node].tilt,
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="bg-border mt-1 w-px flex-1" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-0.5 pt-1">
          <h3
            id={`${id}-title`}
            className="flex items-center gap-2 text-[0.90625rem] leading-[1.3] font-bold"
          >
            {title}
            {badge ? (
              <span
                data-slot="pill"
                className="bg-tone-lavender text-tone-lavender-foreground rounded-full px-2 font-mono text-[0.59375rem] leading-4.5 font-medium tracking-[0.06em] whitespace-nowrap uppercase"
              >
                {badge}
              </span>
            ) : null}
          </h3>
          {description ? (
            <p className="text-detail text-muted-foreground leading-[1.4]">
              {description}
            </p>
          ) : null}
        </div>
        {error ? (
          <div className="-mt-1.5">
            <EditorStepError error={error} />
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}
