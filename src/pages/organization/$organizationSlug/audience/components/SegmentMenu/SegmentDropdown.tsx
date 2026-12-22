import type { ComponentProps } from 'react';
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
import { ChevronDown, Pencil, Plus, Trash, X } from '@/shared/icons/index.ts';

import {
  type FilterTone,
  TONE_FILTER_CONTENT_CLASS,
  TONE_FILTER_ITEM_CLASS,
  ToneCheck,
  ToneCount,
  ToneDot,
} from '../../../shared/components/ToneFilter/index.ts';
import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';

/** The prototype's pastels (`stDD`): All lavender, then mint, butter, blush, sky in turn. */
const SEGMENT_TONES: readonly FilterTone[] = ['mint', 'butter', 'blush', 'sky'];

/** A picked segment or custom filter tints the trigger and its × (prototype `data-on`). */
const TINT: Record<FilterTone, string> = {
  lavender: 'bg-tone-lavender hover:bg-tone-lavender',
  mint: 'bg-tone-mint hover:bg-tone-mint',
  butter: 'bg-tone-butter hover:bg-tone-butter',
  blush: 'bg-tone-blush hover:bg-tone-blush',
  sky: 'bg-tone-sky hover:bg-tone-sky',
};

/** The value of the "All" option. */
export const ALL_SEGMENT = '__all__';

/** The tone of the option at `index` (0 is All). */
function toneAt(index: number): FilterTone {
  return index <= 0
    ? 'lavender'
    : (SEGMENT_TONES[(index - 1) % SEGMENT_TONES.length] ?? 'lavender');
}

/** One option of the dropdown. */
export interface SegmentOption {
  id: string;
  name: string;
  count: number | null;
}

/** The × inside a tinted trigger: back to All (prototype `data-fw-stclear`). */
function ClearButton({
  tone,
  label,
  onClick,
}: {
  tone: FilterTone;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-label={label}
      title={label}
      data-testid={AUDIENCE_TEST_IDS.segmentClear}
      onClick={onClick}
      className={cn(
        'border-foreground min-h-11 w-10 flex-none rounded-s-none rounded-e-xl border-[1.5px] border-s-0 px-0',
        TINT[tone],
      )}
    >
      <span
        data-slot="segment-clear-mark"
        className="bg-card/60 flex size-7 items-center justify-center rounded-lg"
      >
        <X aria-hidden className="size-3.5" />
      </span>
    </Button>
  );
}

/** The trigger: the picked option's dot, name and count; tinted while one is on. */
function SegmentTrigger({
  label,
  ariaLabel,
  tone,
  on,
  count,
  ...props
}: Omit<ComponentProps<typeof Button>, 'children'> & {
  label: string;
  ariaLabel: string;
  tone: FilterTone;
  on: boolean;
  count: string | null;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-label={ariaLabel}
      data-testid={AUDIENCE_TEST_IDS.segment}
      // Radix's trigger props (open state, handlers) pass through.
      {...props}
      className={cn(
        'bg-card min-h-11 gap-2 rounded-xl ps-3.5 pe-2.5 text-[0.84375rem] font-semibold max-md:justify-start md:min-w-62 md:justify-start data-[state=open]:[&>svg]:rotate-180',
        on && [
          TINT[tone],
          'border-foreground rounded-e-none border-[1.5px] border-e-0 font-bold',
        ],
      )}
    >
      <ToneDot tone={tone} />
      <span className="min-w-0 truncate max-md:max-w-48 max-md:shrink-0 md:max-w-40">
        {label}
      </span>
      {count === null ? null : <ToneCount tone={on ? 'card' : tone} value={count} />}
      <ChevronDown aria-hidden className="ms-auto size-3.5 transition-transform" />
    </Button>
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
  clear,
  onPick,
  onSave,
  onRename,
  onDelete,
  onOpenChange,
}: {
  options: readonly SegmentOption[];
  value: string;
  customLabel: string;
  /** How many people the custom filter holds. */
  customCount?: number | null;
  /** A segment or custom filter is on: the × inside the control goes back to All. */
  clear?: { label: string; onClick: () => void };
  onPick: (id: string) => void;
  /** Shown for a custom filter. */
  onSave: (() => void) | null;
  /** Shown for a picked segment (writers). */
  onRename: (() => void) | null;
  onDelete: (() => void) | null;
  /** The menu opened or closed (the saved segments are counted only while it is open). */
  onOpenChange?: (open: boolean) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { formatNumber } = useLocaleFormat();
  const index = options.findIndex((option) => option.id === value);
  const picked = index === -1 ? null : options[index];
  const tone = picked ? toneAt(index) : 'lavender';
  const pickedCount = picked ? picked.count : customCount;
  const shownCount = pickedCount === null ? null : formatNumber(pickedCount);
  const label = picked?.name ?? customLabel;
  const hasActions = onSave !== null || onRename !== null || onDelete !== null;
  return (
    <div className="flex items-center md:min-w-0">
      <DropdownMenu onOpenChange={onOpenChange}>
        <DropdownMenuTrigger asChild>
          <SegmentTrigger
            label={label}
            ariaLabel={`${t(AUDIENCE_KEYS.segments.menu)}: ${label}`}
            tone={tone}
            on={clear !== undefined}
            count={shownCount}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className={TONE_FILTER_CONTENT_CLASS}>
          <DropdownMenuRadioGroup
            aria-label={t(AUDIENCE_KEYS.segments.menu)}
            value={value}
            onValueChange={onPick}
          >
            {options.map((option, at) => (
              <DropdownMenuRadioItem
                key={option.id}
                value={option.id}
                className={TONE_FILTER_ITEM_CLASS}
              >
                <ToneDot tone={toneAt(at)} />
                <span className="flex-1 truncate">{option.name}</span>
                {option.count === null ? null : (
                  <ToneCount tone={toneAt(at)} value={formatNumber(option.count)} />
                )}
                <ToneCheck on={option.id === value} />
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          {hasActions ? <DropdownMenuSeparator /> : null}
          {onSave ? (
            <DropdownMenuItem
              data-testid={AUDIENCE_TEST_IDS.segmentSave}
              onSelect={onSave}
            >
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
      {clear ? <ClearButton tone={tone} {...clear} /> : null}
    </div>
  );
}
