import { cn } from '@/lib/utils.ts';
import { Check } from '@/shared/icons/index.ts';

/** One tile of the builder's scope picker: its value, label, icon and tint. */
export interface ScopeTile<V extends string> {
  value: V;
  label: string;
  icon: typeof Check;
  /** The tile's tint (a design tone's surface classes). */
  tint: string;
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
 * The scope tiles (C-product §2.3 #8): square cards, the picked one ringed with a check badge.
 * A radio group — arrows move between tiles.
 */
export function ScopeTiles<V extends string>({
  label,
  value,
  tiles,
  onChange,
  disabled,
  testId,
}: ScopeTilesProps<V>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {tiles.map((tile) => {
        const picked = tile.value === value;
        const Icon = tile.icon;
        return (
          <button
            key={tile.value}
            type="button"
            role="radio"
            aria-checked={picked}
            disabled={disabled}
            data-testid={testId(tile.value)}
            data-slot="scope-tile"
            onClick={() => onChange(tile.value)}
            className={cn(
              'bg-card relative flex min-h-22 flex-col items-start justify-between gap-2 rounded-2xl border-[1.5px] p-3 text-start text-[0.8125rem] font-bold transition-colors',
              picked ? 'border-primary bg-primary/8 border-2' : 'hover:border-foreground',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'flex size-8 items-center justify-center rounded-lg',
                tile.tint,
              )}
            >
              <Icon className="size-4.5" />
            </span>
            {tile.label}
            {picked ? (
              <span
                aria-hidden
                data-slot="pill"
                className="bg-primary text-primary-foreground absolute end-2 top-2 flex size-5 items-center justify-center rounded-full"
              >
                <Check className="size-3" />
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
