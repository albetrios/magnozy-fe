import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { ChevronDown, X } from '@/shared/icons/index.ts';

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
  const { formatNumber } = useLocaleFormat();
  const label = (filter: Filter) =>
    `${t(KEYS.filters[filter])} ${formatNumber(counts[filter])}`;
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
              <span
                aria-hidden
                className="bg-tone-lavender size-2 shrink-0 rounded-full"
              />
              {t(KEYS.filters[value])}{' '}
              <span
                data-slot="pill"
                className="bg-tone-lavender text-tone-lavender-foreground rounded-full px-2 font-mono text-[0.71875rem] leading-5 font-semibold"
              >
                {formatNumber(counts[value])}
              </span>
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
          <DropdownMenuContent align="start" className="w-55">
            <DropdownMenuLabel>{t(KEYS.filterMenu)}</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={value}
              onValueChange={(next) => onChange(next as Filter)}
            >
              {RECIPIENT_FILTERS.map((filter) => (
                <DropdownMenuRadioItem
                  key={filter}
                  value={filter}
                  data-testid={recipientFilterTestId(filter)}
                >
                  {label(filter)}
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
          <button
            key={filter}
            type="button"
            role="radio"
            aria-checked={value === filter}
            data-slot="pill"
            onClick={() => onChange(filter)}
            className={cn(
              'border-border bg-card inline-flex min-h-11 flex-none items-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap',
              value === filter && 'bg-foreground text-background border-foreground',
            )}
          >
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
          </button>
        ))}
      </div>
    </>
  );
}
