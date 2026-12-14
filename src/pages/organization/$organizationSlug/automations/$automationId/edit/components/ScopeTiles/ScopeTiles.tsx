import { Fragment, useId } from 'react';

import { cn } from '@/lib/utils.ts';
import { Check } from '@/shared/icons/index.ts';

/** One tile of the builder's scope picker: its value, label and icon. */
export interface ScopeTile<V extends string> {
  value: V;
  label: string;
  icon: typeof Check;
}

/**
 * Props for the builder's scope tile radio group: the tiles, the picked value and its
 * change handler.
 */
export interface ScopeTilesProps<V extends string> {
  label: string;
  value: V;
  tiles: readonly ScopeTile<V>[];
  onChange: (value: V) => void;
  disabled?: boolean;
  testId: (value: V) => string;
}

/**
 * The scope tiles (automation-builder.md row 2): compact cards (min 64×64) in one row that
 * scrolls sideways on a phone, a plain icon over the label, the picked one ringed with a check
 * badge. A radio group — arrows move between tiles.
 */
export function ScopeTiles<V extends string>({
  label,
  value,
  tiles,
  onChange,
  disabled,
  testId,
}: ScopeTilesProps<V>) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="-mx-1 flex [scrollbar-width:none] gap-2 overflow-x-auto px-1 py-1"
    >
      {tiles.map((tile) => {
        const picked = tile.value === value;
        const Icon = tile.icon;
        return (
          <Fragment key={tile.value}>
            <input
              id={`${name}-${tile.value}`}
              type="radio"
              name={name}
              value={tile.value}
              checked={picked}
              disabled={disabled}
              onChange={() => onChange(tile.value)}
              className="sr-only"
            />
            <label
              data-testid={testId(tile.value)}
              htmlFor={`${name}-${tile.value}`}
              data-slot="scope-tile"
              className={cn(
                '[:focus-visible+&]:outline-ring [:focus-visible+&]:outline-2 [:focus-visible+&]:outline-offset-2',
                disabled ? undefined : 'cursor-pointer',
                // Below 640 the tiles share the row (the prototype fits all four), never clip the last.
                'bg-card relative flex min-h-16 min-w-16 flex-none flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] px-2.5 py-2.5 text-center text-[0.71875rem] font-semibold transition-colors max-sm:min-w-0 max-sm:flex-1 max-sm:px-1',
                picked
                  ? 'border-primary bg-tone-lavender/60 border-2'
                  : 'hover:border-foreground',
              )}
            >
              {/* The check badge leads: it is absolute, so the order does not move it. */}
              {picked ? (
                <span
                  aria-hidden
                  data-slot="pill"
                  className="bg-primary text-primary-foreground absolute -end-1 -top-1 flex size-4.5 items-center justify-center rounded-full"
                >
                  <Check className="size-3" />
                </span>
              ) : null}
              <Icon aria-hidden className="size-4" />
              {tile.label}
            </label>
          </Fragment>
        );
      })}
    </div>
  );
}
