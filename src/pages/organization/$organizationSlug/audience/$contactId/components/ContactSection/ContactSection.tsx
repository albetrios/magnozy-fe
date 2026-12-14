import type { ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';

/**
 * One card section of the contact drawer (contact-detail.md › Regions):
 * padding 12px 16px, radius 16, the heading in small mono capitals.
 */
export function ContactSection({
  title,
  action,
  className,
  children,
}: {
  title: string;
  /** A link at the heading's end ("+ New property"). */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      data-slot="card"
      aria-label={title}
      className={cn('bg-card border-border rounded-2xl border px-4 py-3', className)}
    >
      <div className="flex items-center justify-between gap-2 pb-2">
        <h3 className="text-muted-foreground text-micro font-mono font-medium tracking-wider uppercase">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}
