import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { ChevronDown, Plus, Search, X } from '@/shared/icons/index.ts';

import {
  broadcastFilterTestId,
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../broadcasts.constants.ts';
import {
  BROADCAST_FILTERS,
  type BroadcastFilter,
  type BroadcastsSearch,
} from '../../broadcasts.search.ts';

/** How long typing settles before the search lands in the URL. */
const SEARCH_SETTLE_MS = 250;

/**
 * The broadcasts tools (broadcasts.md › Toolbar): the status menu with the
 * shown count on the active status, the name search, and New broadcast —
 * a floating pill above the dock on phones. Both filters live in the URL.
 */
export function BroadcastsToolbar({
  search,
  onChange,
  count,
  canWrite,
  onCreate,
}: {
  search: BroadcastsSearch;
  onChange: (next: Partial<BroadcastsSearch>) => void;
  /** How many the active status holds (`estimated_total`), when known. */
  count: number | null;
  canWrite: boolean;
  onCreate: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const [draft, setDraft] = useState(search.q);
  const [seenQ, setSeenQ] = useState(search.q);
  if (search.q !== seenQ) {
    setSeenQ(search.q);
    setDraft(search.q);
  }
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const typeSearch = (value: string) => {
    setDraft(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange({ q: value.trim() }), SEARCH_SETTLE_MS);
  };
  const statusLabel = t(BROADCASTS_KEYS.filter[search.status]);

  return (
    <div
      role="toolbar"
      aria-label={t(BROADCASTS_KEYS.filter.label)}
      data-testid={BROADCASTS_TEST_IDS.toolbar}
      className="flex flex-wrap items-center gap-2 pt-4 pb-3"
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            data-testid={BROADCASTS_TEST_IDS.filter}
            className="bg-card min-h-11 min-w-33 justify-start gap-2 rounded-md ps-3.5 pe-2.5 text-[0.84375rem] font-semibold data-[state=open]:[&_svg]:rotate-180"
          >
            <span aria-hidden className="bg-tone-lavender size-2 shrink-0 rounded-full" />
            {statusLabel}
            {count === null ? null : (
              <>
                {' '}
                <span
                  data-slot="pill"
                  className="bg-tone-lavender text-tone-lavender-foreground rounded-full px-2 font-mono text-[0.71875rem] leading-5 font-semibold"
                >
                  {formatNumber(count)}
                </span>
              </>
            )}
            {/* Named by what it shows, then what it does (WCAG 2.5.3). */}
            <span className="sr-only">
              {' · '}
              {t(BROADCASTS_KEYS.filter.label)}
            </span>
            <ChevronDown aria-hidden className="ms-auto size-3.5 transition-transform" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-48">
          <DropdownMenuLabel>{t(BROADCASTS_KEYS.filter.label)}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={search.status}
            onValueChange={(status) => onChange({ status: status as BroadcastFilter })}
          >
            {BROADCAST_FILTERS.map((status) => (
              <DropdownMenuRadioItem
                key={status}
                value={status}
                data-testid={broadcastFilterTestId(status)}
              >
                {t(BROADCASTS_KEYS.filter[status])}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="relative ms-auto min-w-48 flex-[0_1_18.75rem] max-md:order-first max-md:w-full max-md:flex-auto">
        <Search
          className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
          aria-hidden
        />
        <Input
          ref={inputRef}
          type="search"
          value={draft}
          onChange={(event) => typeSearch(event.target.value)}
          placeholder={t(BROADCASTS_KEYS.search)}
          aria-label={t(BROADCASTS_KEYS.search)}
          data-testid={BROADCASTS_TEST_IDS.search}
          data-slot="input"
          className="bg-card border-border min-h-11 rounded-md ps-9 pe-9"
        />
        {draft ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t(BROADCASTS_KEYS.clearSearch)}
            data-testid={BROADCASTS_TEST_IDS.clearSearch}
            className="absolute end-1 top-1/2 -translate-y-1/2"
            onClick={() => {
              typeSearch('');
              inputRef.current?.focus();
            }}
          >
            <X aria-hidden />
          </Button>
        ) : null}
      </div>
      {canWrite ? (
        <Button
          type="button"
          data-testid={BROADCASTS_TEST_IDS.create}
          onClick={onCreate}
          data-slot="pill"
          className="bg-tone-butter border-hard text-tone-butter-foreground hover:bg-tone-butter min-h-11 gap-1.75 rounded-md border-[1.5px] px-3 text-sm font-bold shadow-(--elevation-hard) max-md:fixed max-md:end-4 max-md:bottom-[calc(var(--floating-bottom-offset,0rem)+env(safe-area-inset-bottom,0px)+1rem)] max-md:z-30 max-md:rounded-full"
        >
          <Plus aria-hidden />
          {t(BROADCASTS_KEYS.new)}
        </Button>
      ) : null}
    </div>
  );
}
