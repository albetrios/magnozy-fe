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
import { useConversationCounts } from '@/shared/hooks/useConversationCounts/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Check, ChevronDown, Search, X } from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../inbox.constants.ts';
import { INBOX_FILTERS, type InboxFilter, type InboxSearch } from '../../inbox.search.ts';

/** Each filter's colour (inbox.md › filter menu): dot and count pill. */
const FILTER_TONE: Record<InboxFilter, { dot: string; pill: string }> = {
  all: {
    dot: 'bg-tone-lavender-dot',
    pill: 'bg-tone-lavender text-tone-lavender-foreground',
  },
  unassigned: { dot: 'bg-tone-mint-dot', pill: 'bg-tone-mint text-tone-mint-foreground' },
  mine: { dot: 'bg-tone-butter-dot', pill: 'bg-tone-butter text-tone-butter-foreground' },
  unread: { dot: 'bg-tone-blush-dot', pill: 'bg-tone-blush text-tone-blush-foreground' },
};

/** A filter's count, in its colour. */
function CountPill({ filter, value }: { filter: InboxFilter; value: string }) {
  return (
    <span
      data-slot="pill"
      className={cn(
        'rounded-full px-2 font-mono text-[0.71875rem] leading-5 font-semibold',
        FILTER_TONE[filter].pill,
      )}
    >
      {value}
    </span>
  );
}

/** How long typing settles before the search lands in the URL (and the query). */
const SEARCH_SETTLE_MS = 250;

/**
 * The inbox tools (inbox.md › Tools bar): the conversation filter — a menu of
 * All / Unassigned / Mine / Unread with their counts, a dot while anything is
 * unread, an × to go back to All — and the search. On phones the search comes
 * first, full width.
 */
export function InboxToolbar({
  search,
  onChange,
  allCount,
  allCountMore = false,
  className,
}: {
  search: InboxSearch;
  onChange: (next: Partial<InboxSearch>) => void;
  /** Conversations in the whole inbox (the All list), when it has loaded. */
  allCount?: number;
  /** The All list has more pages, so `allCount` is a floor ("40+"). */
  allCountMore?: boolean;
  className?: string;
}) {
  const { t } = useTranslation(INBOX_NS);
  const { formatNumber } = useLocaleFormat();
  const counts = useConversationCounts().data;
  const countOf: Record<InboxFilter, number | undefined> = {
    all: allCount,
    unassigned: counts?.unassigned,
    mine: counts?.mine,
    unread: counts?.unread,
  };
  const [draft, setDraft] = useState(search.q);
  // The URL changed under the field ("Show all conversations", back): adopt it.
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

  const hasUnread = (counts?.unread ?? 0) > 0;
  const current = t(INBOX_KEYS.filters[search.filter]);
  const currentCount = countOf[search.filter];
  const countText = (filter: InboxFilter, value: number) =>
    filter === 'all' && allCountMore ? `${formatNumber(value)}+` : formatNumber(value);

  return (
    <div
      role="toolbar"
      aria-label={t(INBOX_KEYS.toolbar.label)}
      data-testid={INBOX_TEST_IDS.toolbar}
      className={cn(
        'flex flex-wrap items-center gap-3 pt-4 pb-3 max-md:gap-2',
        className,
      )}
    >
      <div className="flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              data-testid={INBOX_TEST_IDS.filter}
              className="bg-card relative min-h-11 min-w-30 justify-start gap-2 rounded-md ps-3.5 pe-2.5 text-[0.84375rem] font-semibold data-[state=open]:[&_svg]:rotate-180"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'size-2 shrink-0 rounded-full',
                  FILTER_TONE[search.filter].dot,
                )}
              />
              <span>{current}</span>
              {currentCount === undefined ? null : (
                <CountPill
                  filter={search.filter}
                  value={countText(search.filter, currentCount)}
                />
              )}
              {hasUnread ? (
                <span
                  aria-hidden="true"
                  data-slot="unread-dot"
                  className="bg-tone-lavender-dot ring-card absolute -end-0.5 -top-0.5 size-2 rounded-full ring-2"
                />
              ) : null}
              {/* Named by what it shows, then what it does (WCAG 2.5.3). */}
              <span className="sr-only">
                {' · '}
                {t(INBOX_KEYS.toolbar.filterAria)}
              </span>
              <ChevronDown
                className="ms-auto size-3.5 transition-transform"
                aria-hidden
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            aria-label={t(INBOX_KEYS.toolbar.filterMenu)}
            className="min-w-52 rounded-2xl p-1.5"
          >
            <DropdownMenuRadioGroup
              value={search.filter}
              onValueChange={(value) => onChange({ filter: value as InboxFilter })}
            >
              {INBOX_FILTERS.map((filter) => (
                <DropdownMenuRadioItem
                  key={filter}
                  value={filter}
                  data-testid={`inbox-filter-${filter}`}
                  className="data-[state=checked]:ring-foreground min-h-9 gap-2.5 rounded-xl ps-3 pe-3 text-[0.84375rem] font-semibold data-[state=checked]:ring-[1.5px] data-[state=checked]:ring-inset [&>span:first-child]:hidden"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'size-2 shrink-0 rounded-full',
                      FILTER_TONE[filter].dot,
                    )}
                  />
                  <span className="flex-1">{t(INBOX_KEYS.filters[filter])}</span>
                  {countOf[filter] === undefined ? null : (
                    <CountPill
                      filter={filter}
                      value={countText(filter, countOf[filter] ?? 0)}
                    />
                  )}
                  <Check
                    aria-hidden
                    className={cn(
                      'size-3.5',
                      search.filter === filter ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {search.filter === 'all' ? null : (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t(INBOX_KEYS.toolbar.clearFilter)}
            data-testid={INBOX_TEST_IDS.clearFilter}
            onClick={() => onChange({ filter: 'all' })}
          >
            <X aria-hidden />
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
          placeholder={t(INBOX_KEYS.toolbar.searchPlaceholder)}
          aria-label={t(INBOX_KEYS.toolbar.searchLabel)}
          data-testid={INBOX_TEST_IDS.search}
          className="min-h-11 rounded-xl ps-9 pe-9 max-md:min-h-12 max-md:rounded-2xl [&::-webkit-search-cancel-button]:appearance-none"
        />
        {draft ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t(INBOX_KEYS.toolbar.clearSearch)}
            data-testid={INBOX_TEST_IDS.clearSearch}
            className="absolute end-1.5 top-1/2 -translate-y-1/2"
            onClick={() => {
              typeSearch('');
              inputRef.current?.focus();
            }}
          >
            <X aria-hidden />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
