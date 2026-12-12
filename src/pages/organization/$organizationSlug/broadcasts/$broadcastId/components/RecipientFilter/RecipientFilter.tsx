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
} from '../../../shared/broadcast-recipients.ts';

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
              aria-label={`${t(KEYS.filterLabel)}: ${label(value)}`}
              data-testid={BROADCASTS_TEST_IDS.recipientFilter}
              className="rounded-xl"
            >
              {label(value)}
              <ChevronDown aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-55">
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
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:hidden"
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
              'border-border min-h-11 flex-none rounded-full border px-4 text-sm font-semibold whitespace-nowrap',
              value === filter && 'bg-foreground text-background border-foreground',
            )}
          >
            {label(filter)}
          </button>
        ))}
      </div>
    </>
  );
}
