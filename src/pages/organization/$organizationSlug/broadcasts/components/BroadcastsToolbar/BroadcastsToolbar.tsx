import { useEffect, useRef, useState } from 'react';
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
import { Input } from '@/shared/components/ui/input.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { ChevronDown, Plus, Search, X } from '@/shared/icons/index.ts';

import {
  type FilterTone,
  TONE_FILTER_CONTENT_CLASS,
  TONE_FILTER_ITEM_CLASS,
  ToneCheck,
  ToneCount,
  ToneDot,
} from '../../../shared/components/ToneFilter/index.ts';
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

/** Each status's colour in the menu (broadcasts.md › Status menu). */
const STATUS_TONE: Record<BroadcastFilter, FilterTone> = {
  all: 'lavender',
  draft: 'mint',
  scheduled: 'butter',
  sending: 'blush',
  sent: 'sky',
  cancelled: 'lavender',
};

/**
 * A filtered trigger (and its ×) wears the status's pastel as one control; its
 * label, chevron and × stay ink (prototype `[data-fw-stdd][data-on="1"]`).
 */
const TRIGGER_TINT: Record<FilterTone, string> = {
  lavender: 'bg-tone-lavender border-tone-lavender-dot/40 hover:bg-tone-lavender',
  mint: 'bg-tone-mint border-tone-mint-dot/40 hover:bg-tone-mint',
  butter: 'bg-tone-butter border-tone-butter-dot/40 hover:bg-tone-butter',
  blush: 'bg-tone-blush border-tone-blush-dot/40 hover:bg-tone-blush',
  sky: 'bg-tone-sky border-tone-sky-dot/40 hover:bg-tone-sky',
};

/** The filtered trigger's ink: label, chevron and × (not the tone's foreground). */
const TRIGGER_INK = 'text-foreground hover:text-foreground';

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
  counts,
  canWrite,
  onCreate,
}: {
  search: BroadcastsSearch;
  onChange: (next: Partial<BroadcastsSearch>) => void;
  /** How many the active status holds (`estimated_total`), when known. */
  count: number | null;
  /** Each status's count (the menu's pills), `null` until read. */
  counts?: Partial<Record<BroadcastFilter, number | null>>;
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
  const countOf = (status: BroadcastFilter): number | null =>
    status === search.status && count !== null ? count : (counts?.[status] ?? null);
  const activeCount = countOf(search.status);
  const filtered = search.status !== 'all';

  return (
    <div
      role="toolbar"
      aria-label={t(BROADCASTS_KEYS.filter.label)}
      data-testid={BROADCASTS_TEST_IDS.toolbar}
      className="-mx-2 my-2.5 flex flex-wrap items-center gap-3 p-2 max-sm:gap-2"
    >
      <div className="flex items-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              data-testid={BROADCASTS_TEST_IDS.filter}
              className={cn(
                'bg-card min-h-11 min-w-33 justify-start gap-2 rounded-md ps-3.5 pe-2.5 text-[0.84375rem] font-semibold data-[state=open]:[&_svg]:rotate-180',
                // Filtered: the trigger and its × are one control in a 1.5px ink outline,
                // no divider between them (prototype `data-on`, as the audience segment).
                filtered && [
                  TRIGGER_TINT[STATUS_TONE[search.status]],
                  TRIGGER_INK,
                  // 4px from the chevron to the × square (prototype `padding-right:4px`).
                  'border-foreground hover:border-foreground min-w-0 rounded-e-none border-[1.5px] border-e-0 pe-1 font-bold',
                ],
              )}
            >
              <ToneDot tone={STATUS_TONE[search.status]} />
              {statusLabel}
              {activeCount === null ? null : (
                <>
                  {' '}
                  <ToneCount
                    // The prototype's count pill: the status pastel; see-through white on a tinted (filtered) trigger.
                    tone={filtered ? 'glass' : STATUS_TONE[search.status]}
                    value={formatNumber(activeCount)}
                  />
                </>
              )}
              {/* Named by what it shows, then what it does (WCAG 2.5.3). */}
              <span className="sr-only">
                {' · '}
                {t(BROADCASTS_KEYS.filter.label)}
              </span>
              <ChevronDown
                aria-hidden
                className="ms-auto size-3.5 transition-transform"
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            aria-label={t(BROADCASTS_KEYS.filter.label)}
            className={TONE_FILTER_CONTENT_CLASS}
          >
            <DropdownMenuRadioGroup
              value={search.status}
              onValueChange={(status) => onChange({ status: status as BroadcastFilter })}
            >
              {BROADCAST_FILTERS.map((status) => (
                <DropdownMenuRadioItem
                  key={status}
                  value={status}
                  data-testid={broadcastFilterTestId(status)}
                  className={TONE_FILTER_ITEM_CLASS}
                >
                  <ToneDot tone={STATUS_TONE[status]} />
                  <span className="flex-1">{t(BROADCASTS_KEYS.filter[status])}</span>
                  {/* Every status shows its count (D124 amended toward the prototype). */}
                  {countOf(status) === null ? null : (
                    <ToneCount
                      tone={STATUS_TONE[status]}
                      value={formatNumber(countOf(status) ?? 0)}
                    />
                  )}
                  <ToneCheck on={status === search.status} />
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {search.status === 'all' ? null : (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t(BROADCASTS_KEYS.filter.clear)}
            title={t(BROADCASTS_KEYS.filter.clear)}
            data-testid={BROADCASTS_TEST_IDS.clearFilter}
            className={cn(
              // The 28px × square, then 8px to the outline (prototype `margin-right:8px`).
              'h-11 w-9 justify-start rounded-s-none rounded-e-md border-s-0 px-0',
              TRIGGER_TINT[STATUS_TONE[search.status]],
              TRIGGER_INK,
              'border-foreground hover:border-foreground border-[1.5px] border-s-0',
            )}
            onClick={() => onChange({ status: 'all' })}
          >
            {/* The × sits in its own white/60 square (prototype `data-fw-stclear`). */}
            <span
              data-slot="status-clear-mark"
              className="bg-card/60 flex size-7 items-center justify-center rounded-sm"
            >
              <X aria-hidden className="size-3.5" />
            </span>
          </Button>
        )}
      </div>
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
          className="bg-tone-butter border-hard text-tone-butter-foreground hover:bg-tone-butter max-md:z-bar min-h-11 gap-1.75 rounded-md border-[1.5px] px-3 text-sm font-bold shadow-(--elevation-hard) max-md:fixed max-md:end-4 max-md:bottom-[calc(var(--floating-bottom-offset,0rem)+env(safe-area-inset-bottom,0px)+1rem)] max-md:rounded-full"
        >
          <Plus aria-hidden />
          {t(BROADCASTS_KEYS.new)}
        </Button>
      ) : null}
    </div>
  );
}
