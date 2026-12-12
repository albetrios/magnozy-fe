import type { ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';

/**
 * Props for a connect stage's header: kicker, title, the tilted tile's icon and tint, and
 * the lead line.
 */
export interface StageHeaderProps {
  kicker: string;
  title: string;
  /** The tilted tile's mark. */
  icon: ReactNode;
  /** The tile's tint (a design tone's surface classes). */
  tint: string;
  lead?: ReactNode;
}

/** A stage's top: the tilted tile (−6°), the kicker, the heading and its lead line. */
export function StageHeader({ kicker, title, icon, tint, lead }: StageHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <span
        aria-hidden
        className={cn(
          'border-foreground flex size-13 -rotate-6 items-center justify-center rounded-2xl border-[1.5px] [&_svg]:size-6',
          tint,
        )}
      >
        {icon}
      </span>
      <p className="text-muted-foreground font-mono text-[0.6875rem] tracking-[.08em] uppercase">
        {kicker}
      </p>
      <h2 className="font-heading text-2xl leading-tight font-extrabold tracking-tight">
        {title}
      </h2>
      {lead ? <p className="text-muted-foreground text-sm">{lead}</p> : null}
    </div>
  );
}
