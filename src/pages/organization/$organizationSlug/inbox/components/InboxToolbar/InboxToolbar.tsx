import { useEffect, useRef, useState } from 'react';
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
import { Input } from '@/shared/components/ui/input.tsx';
import { useConversationCounts } from '@/shared/hooks/useConversationCounts/index.ts';
import { ChevronDown, Search, X } from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../inbox.constants.ts';
import { INBOX_FILTERS, type InboxFilter, type InboxSearch } from '../../inbox.search.ts';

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
  className,
}: {
  search: InboxSearch;
  onChange: (next: Partial<InboxSearch>) => void;
  className?: string;
}) {
  const { t } = useTranslation(INBOX_NS);
  const counts = useConversationCounts().data;
  const countOf: Record<InboxFilter, number | undefined> = {
    all: undefined,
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
              className="min-h-11 gap-2 rounded-xl"
            >
              {hasUnread ? (
                <span aria-hidden="true" className="bg-destructive size-2 rounded-full" />
              ) : null}
              <span className="font-semibold">{current}</span>
              {currentCount === undefined ? null : (
                <span className="text-muted-foreground font-mono">{currentCount}</span>
              )}
              {/* Named by what it shows, then what it does (WCAG 2.5.3). */}
              <span className="sr-only">
                {' · '}
                {t(INBOX_KEYS.toolbar.filterAria)}
              </span>
              <ChevronDown className="size-4" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-52">
            <DropdownMenuLabel>{t(INBOX_KEYS.toolbar.filterMenu)}</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={search.filter}
              onValueChange={(value) => onChange({ filter: value as InboxFilter })}
            >
              {INBOX_FILTERS.map((filter) => (
                <DropdownMenuRadioItem
                  key={filter}
                  value={filter}
                  data-testid={`inbox-filter-${filter}`}
                  className="min-h-9"
                >
                  <span className="flex-1">{t(INBOX_KEYS.filters[filter])}</span>
                  {countOf[filter] === undefined ? null : (
                    <span className="text-muted-foreground font-mono">
                      {countOf[filter]}
                    </span>
                  )}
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
          className="min-h-11 rounded-xl ps-9 pe-9 max-md:min-h-12 max-md:rounded-2xl"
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
