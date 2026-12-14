import type { ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';

/**
 * Props for a connect stage's header: kicker, title, the tilted tile's icon and tint, the
 * lead line and how the header is laid out.
 */
export interface StageHeaderProps {
  kicker: ReactNode;
  title: string;
  /** The tilted tile's mark; none for a header without a tile. */
  icon?: ReactNode;
  /** The tile's tint (a design tone's surface classes). */
  tint?: string;
  lead?: ReactNode;
  /**
   * `stack` (default): tile, kicker, title, lead under each other — the error stage.
   * `row`: the tile beside the kicker, title and lead — the intro.
   * `center`: everything centred — the progress and done stages.
   */
  layout?: 'stack' | 'row' | 'center';
}

/** A stage's top: the tilted tile (−6°), the kicker, the heading and its lead line. */
export function StageHeader({
  kicker,
  title,
  icon,
  tint,
  lead,
  layout = 'stack',
}: StageHeaderProps) {
  const tile = icon ? (
    <span
      aria-hidden
      className={cn(
        'flex size-13 flex-none -rotate-6 items-center justify-center rounded-2xl [&_svg]:size-6',
        tint,
        layout === 'center' && 'mx-auto',
      )}
    >
      {icon}
    </span>
  ) : null;
  const text = (
    <div
      className={cn('flex min-w-0 flex-col gap-1', layout === 'center' && 'items-center')}
    >
      {kicker ? (
        <p className="text-muted-foreground flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-[.08em] uppercase">
          {kicker}
        </p>
      ) : null}
      <h2 className="font-heading text-2xl leading-tight font-extrabold tracking-[-0.035em] text-balance">
        {title}
      </h2>
      {lead ? (
        <p className="text-muted-foreground text-sm leading-relaxed">{lead}</p>
      ) : null}
    </div>
  );
  if (layout === 'row') {
    return (
      <div className="flex items-center gap-3.5">
        {tile}
        {text}
      </div>
    );
  }
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        layout === 'center' && 'items-center text-center',
      )}
    >
      {tile}
      {text}
    </div>
  );
}
