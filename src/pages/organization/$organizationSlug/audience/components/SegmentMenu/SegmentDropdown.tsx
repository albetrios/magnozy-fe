import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Check, ChevronDown, Pencil, Plus, Trash } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';

/** The prototype's dots: All lavender, the segments mint, butter, blush, sky in turn. */
const SEGMENT_TONES = [
  { dot: 'bg-tone-mint-dot', pill: 'bg-tone-mint text-tone-mint-foreground' },
  { dot: 'bg-tone-butter-dot', pill: 'bg-tone-butter text-tone-butter-foreground' },
  { dot: 'bg-tone-blush-dot', pill: 'bg-tone-blush text-tone-blush-foreground' },
  { dot: 'bg-tone-sky-dot', pill: 'bg-tone-sky text-tone-sky-foreground' },
] as const;
const ALL_TONE = {
  dot: 'bg-tone-lavender-dot',
  pill: 'bg-tone-lavender text-tone-lavender-foreground',
} as const;

/** The value of the "All" option. */
export const ALL_SEGMENT = '__all__';

/** The tone of the option at `index` (0 is All). */
function toneAt(index: number) {
  return index <= 0
    ? ALL_TONE
    : (SEGMENT_TONES[(index - 1) % SEGMENT_TONES.length] ?? ALL_TONE);
}

/** One option of the dropdown. */
export interface SegmentOption {
  id: string;
  name: string;
  count: number | null;
}

function CountPill({ count, className }: { count: number | null; className: string }) {
  const { formatNumber } = useLocaleFormat();
  if (count === null) return null;
  return (
    <span
      data-slot="pill"
      className={`${className} text-caption min-w-5 rounded-full px-1.5 text-center font-semibold tabular-nums`}
    >
      {formatNumber(count)}
    </span>
  );
}

/**
 * The dropdown itself: a trigger with the picked option's dot, name and
 * count, then every option (dot, name, count, check) and the actions.
 * `value` is `''` for a custom filter (no option picked).
 */
export function SegmentDropdown({
  options,
  value,
  customLabel,
  customCount = null,
  joined = false,
  onPick,
  onSave,
  onRename,
  onDelete,
}: {
  options: readonly SegmentOption[];
  value: string;
  customLabel: string;
  /** How many people the custom filter holds. */
  customCount?: number | null;
  /** An × sits flush on the trigger's end (a segment or custom filter is on). */
  joined?: boolean;
  onPick: (id: string) => void;
  /** Shown for a custom filter. */
  onSave: (() => void) | null;
  /** Shown for a picked segment (writers). */
  onRename: (() => void) | null;
  onDelete: (() => void) | null;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const index = options.findIndex((option) => option.id === value);
  const picked = index === -1 ? null : options[index];
  const tone = picked ? toneAt(index) : ALL_TONE;
  const label = picked?.name ?? customLabel;
  const hasActions = onSave !== null || onRename !== null || onDelete !== null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={`${t(AUDIENCE_KEYS.segments.menu)}: ${label}`}
          data-testid={AUDIENCE_TEST_IDS.segment}
          className={cn(
            'min-h-10 min-w-0 gap-2 rounded-xl max-md:flex-1 max-md:justify-start md:min-w-52 md:justify-start',
            joined && 'rounded-e-none',
          )}
        >
          <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${tone.dot}`} />
          <span className="min-w-0 truncate font-semibold md:max-w-40">{label}</span>
          <CountPill count={picked ? picked.count : customCount} className={tone.pill} />
          <ChevronDown aria-hidden className="ms-auto size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-56 p-1.5">
        <DropdownMenuRadioGroup
          aria-label={t(AUDIENCE_KEYS.segments.menu)}
          value={value}
          onValueChange={onPick}
        >
          {options.map((option, at) => (
            <DropdownMenuRadioItem
              key={option.id}
              value={option.id}
              className="data-[state=checked]:ring-primary gap-2 rounded-lg ps-2 data-[state=checked]:ring-2 [&>span:first-child]:hidden"
            >
              <span
                aria-hidden
                className={`size-1.5 shrink-0 rounded-full ${toneAt(at).dot}`}
              />
              <span className="flex-1 truncate font-medium">{option.name}</span>
              <CountPill count={option.count} className={toneAt(at).pill} />
              {option.id === value ? <Check aria-hidden className="size-4" /> : null}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {hasActions ? <DropdownMenuSeparator /> : null}
        {onSave ? (
          <DropdownMenuItem data-testid={AUDIENCE_TEST_IDS.segmentSave} onSelect={onSave}>
            <Plus aria-hidden />
            {t(AUDIENCE_KEYS.segments.save)}
          </DropdownMenuItem>
        ) : null}
        {onRename ? (
          <DropdownMenuItem
            data-testid={AUDIENCE_TEST_IDS.segmentRename}
            onSelect={onRename}
          >
            <Pencil aria-hidden />
            {t(AUDIENCE_KEYS.segments.rename)}
          </DropdownMenuItem>
        ) : null}
        {onDelete ? (
          <DropdownMenuItem
            variant="destructive"
            data-testid={AUDIENCE_TEST_IDS.segmentDelete}
            onSelect={onDelete}
          >
            <Trash aria-hidden />
            {t(AUDIENCE_KEYS.segments.delete)}
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
