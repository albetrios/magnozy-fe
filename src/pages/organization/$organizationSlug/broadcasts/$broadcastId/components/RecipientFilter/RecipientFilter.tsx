import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { ChevronDown, X } from '@/shared/icons/index.ts';

import {
  type FilterTone,
  TONE_FILTER_CONTENT_CLASS,
  TONE_FILTER_ITEM_CLASS,
  ToneCheck,
  ToneCount,
  ToneDot,
} from '../../../../shared/components/ToneFilter/index.ts';
import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
  recipientFilterTestId,
} from '../../../broadcasts.constants.ts';
import {
  RECIPIENT_FILTERS,
  type RecipientFilter as Filter,
} from '../../../broadcasts.search.ts';

const KEYS = BROADCASTS_KEYS.report;

/** Each outcome's colour in the menu (broadcast-report.md › Recipients header). */
const RECIPIENT_TONE: Record<Filter, FilterTone> = {
  all: 'lavender',
  sent: 'mint',
  replied: 'butter',
  tapped: 'blush',
  skipped: 'sky',
  failed: 'lavender',
};

/**
 * The recipient filter (broadcast-report.md › Recipients header): a menu
 * with counts and a clear ✕ from 768px, a scrolling chip row on phones.
 * The filter lives in the URL (`recipientFilter`).
 */
export function RecipientFilter({
  value,
  counts,
  onChange,
}: {
  value: Filter;
  counts: Readonly<Record<Filter, number>>;
  onChange: (next: Filter) => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const chipGroup = useId();
  const { formatNumber } = useLocaleFormat();
  return (
    <>
      <div className="flex items-center gap-1 max-md:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-testid={BROADCASTS_TEST_IDS.recipientFilter}
              className="bg-card min-h-11 min-w-28 justify-start gap-2 rounded-md ps-3.5 pe-2.5 text-[0.84375rem] font-semibold data-[state=open]:[&_svg]:rotate-180"
            >
              <ToneDot tone={RECIPIENT_TONE[value]} />
              {t(KEYS.filters[value])}{' '}
              <ToneCount
                tone={RECIPIENT_TONE[value]}
                value={formatNumber(counts[value])}
              />
              {/* Named by what it shows, then what it does (WCAG 2.5.3). */}
              <span className="sr-only">
                {' · '}
                {t(KEYS.filterLabel)}
              </span>
              <ChevronDown
                aria-hidden
                className="ms-auto size-3.5 transition-transform"
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            aria-label={t(KEYS.filterMenu)}
            className={TONE_FILTER_CONTENT_CLASS}
          >
            <DropdownMenuRadioGroup
              value={value}
              onValueChange={(next) => onChange(next as Filter)}
            >
              {RECIPIENT_FILTERS.map((filter) => (
                <DropdownMenuRadioItem
                  key={filter}
                  value={filter}
                  data-testid={recipientFilterTestId(filter)}
                  className={TONE_FILTER_ITEM_CLASS}
                >
                  <ToneDot tone={RECIPIENT_TONE[filter]} />
                  <span className="flex-1">{t(KEYS.filters[filter])}</span>
                  <ToneCount
                    tone={RECIPIENT_TONE[filter]}
                    value={formatNumber(counts[filter])}
                  />
                  <ToneCheck on={filter === value} />
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {value === 'all' ? null : (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t(KEYS.clearFilter)}
            data-testid={BROADCASTS_TEST_IDS.recipientFilterClear}
            onClick={() => onChange('all')}
          >
            <X aria-hidden />
          </Button>
        )}
      </div>
      <div
        role="radiogroup"
        aria-label={t(KEYS.filterMenu)}
        className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 md:hidden"
      >
        {RECIPIENT_FILTERS.map((filter) => (
          <label
            key={filter}
            data-slot="pill"
            className={cn(
              'border-border bg-card relative inline-flex min-h-11 flex-none cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap',
              'has-focus-visible:outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2',
              value === filter && 'bg-foreground text-background border-foreground',
            )}
          >
            {/* The native radio holds the state; the label around it is the visual chip.
                (This comment leads the label on purpose: jsx-a11y 6.10's
                label-has-associated-control crashes on a label whose first child is an element.) */}
            <input
              type="radio"
              name={chipGroup}
              value={filter}
              checked={value === filter}
              onChange={() => onChange(filter)}
              className="sr-only"
            />
            {t(KEYS.filters[filter])}
            <span
              data-slot="pill"
              className={cn(
                'bg-muted text-foreground rounded-full px-1.5 font-mono text-[0.71875rem] leading-5',
                value === filter && 'bg-background/20 text-background',
              )}
            >
              {formatNumber(counts[filter])}
            </span>
          </label>
        ))}
      </div>
    </>
  );
}
