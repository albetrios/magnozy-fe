import type { ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import type { AppIcon } from '@/shared/icons/index.ts';

/**
 * One section of the editor (broadcast-editor.md › Regions): a timeline node
 * with its icon, the title and description, the body, and — once shown — the
 * section's error as an alert under it.
 */
export function EditorStep({
  id,
  icon: Icon,
  title,
  badge,
  description,
  error,
  children,
}: {
  id: string;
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
          className={cn(
            'grid size-8 flex-none place-items-center rounded-xl',
            TONE_CLASSES.lavender.surface,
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
            className="font-heading flex items-center gap-2 text-base font-bold"
          >
            {title}
            {badge ? (
              <span className="text-muted-foreground font-mono text-xs font-medium uppercase">
                {badge}
              </span>
            ) : null}
          </h3>
          {description ? (
            <p className="text-caption text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-destructive text-caption -mt-1.5 font-semibold">
            {error}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
