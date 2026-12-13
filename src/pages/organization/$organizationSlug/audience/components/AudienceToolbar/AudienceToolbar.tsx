import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import {
  ArrowUpDown,
  Download,
  MoreHorizontal,
  Plus,
  Search,
  Tag,
  X,
} from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
  AUDIENCE_TOOL_TILE_CLASS,
} from '../../audience.constants.ts';
import {
  AUDIENCE_SORTS,
  type AudienceSearch,
  type AudienceSort,
} from '../../audience.search.ts';
import type { ContactTag } from '../../shared/audience-contracts.ts';
import { TagMenu } from './TagMenu.tsx';

/** How long typing settles before the search lands in the URL (and the query). */
const SEARCH_SETTLE_MS = 250;

/**
 * The audience tools (audience.md › Toolbar): the segment dropdown, the tag
 * filter when the URL holds a `tag`, the sort, the filter and columns slots, the search, Export and the
 * ⋯ menu (Manage tags, Create custom property). On phones the search comes
 * first, full width.
 */
export function AudienceToolbar({
  search,
  onChange,
  tags,
  segment,
  filter,
  columns,
  onExport,
  exporting,
  onManageTags,
  onCreateProperty,
  canWrite,
  className,
}: {
  search: AudienceSearch;
  onChange: (next: Partial<AudienceSearch>) => void;
  tags: readonly ContactTag[];
  /** The segment dropdown (All + saved segments). */
  segment: ReactNode;
  /** The Filter button (with its popover). */
  filter: ReactNode;
  /** The Columns button (with its popover). */
  columns: ReactNode;
  onExport: () => void;
  exporting: boolean;
  onManageTags: () => void;
  onCreateProperty: () => void;
  canWrite: boolean;
  className?: string;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [draft, setDraft] = useState(search.q);
  // The URL changed under the field (Clear filters, back): adopt it.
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

  return (
    <div
      role="toolbar"
      aria-label={t(AUDIENCE_KEYS.toolbar.label)}
      data-testid={AUDIENCE_TEST_IDS.toolbar}
      className={cn('flex flex-wrap items-center gap-2 pt-4 pb-3', className)}
    >
      {/* On a phone the segment takes the row's slack, so ⋯ never wraps (audience.md › Mobile). */}
      <div className="flex min-w-0 max-md:flex-1">{segment}</div>
      {/* A tag from the URL (a contact's tag chip) shows as its own clearable filter. */}
      {search.tag ? (
        <TagMenu tag={search.tag} tags={tags} onChange={(tag) => onChange({ tag })} />
      ) : null}
      {filter}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label={`${t(AUDIENCE_KEYS.toolbar.sort)}: ${t(AUDIENCE_KEYS.sorts[search.sort])}`}
            title={t(AUDIENCE_KEYS.toolbar.sort)}
            data-testid={AUDIENCE_TEST_IDS.sort}
            className={cn(AUDIENCE_TOOL_TILE_CLASS, 'max-md:hidden')}
          >
            <ArrowUpDown aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-48">
          <DropdownMenuLabel>{t(AUDIENCE_KEYS.toolbar.sort)}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={search.sort}
            onValueChange={(sort) => onChange({ sort: sort as AudienceSort })}
          >
            {AUDIENCE_SORTS.map((sort) => (
              <DropdownMenuRadioItem key={sort} value={sort}>
                {t(AUDIENCE_KEYS.sorts[sort])}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {/* Phones show cards, not the table: no Columns (audience.md › Toolbar). */}
      <div className="contents max-md:hidden">{columns}</div>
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
          placeholder={t(AUDIENCE_KEYS.toolbar.search)}
          aria-label={t(AUDIENCE_KEYS.toolbar.search)}
          title={t(AUDIENCE_KEYS.toolbar.searchHint)}
          data-testid={AUDIENCE_TEST_IDS.search}
          className="min-h-11 rounded-xl ps-9 pe-9"
        />
        {draft ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t(AUDIENCE_KEYS.toolbar.clearSearch)}
            data-testid={AUDIENCE_TEST_IDS.clearSearch}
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
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        aria-label={t(AUDIENCE_KEYS.toolbar.export)}
        title={t(AUDIENCE_KEYS.toolbar.export)}
        data-testid={AUDIENCE_TEST_IDS.export}
        className={AUDIENCE_TOOL_TILE_CLASS}
        isLoading={exporting}
        onClick={onExport}
      >
        <Download aria-hidden />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label={t(AUDIENCE_KEYS.toolbar.more)}
            data-testid={AUDIENCE_TEST_IDS.more}
            className={AUDIENCE_TOOL_TILE_CLASS}
          >
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-56">
          <DropdownMenuItem
            data-testid={AUDIENCE_TEST_IDS.manageTags}
            onSelect={onManageTags}
          >
            <Tag aria-hidden />
            {t(AUDIENCE_KEYS.more.manageTags)}
          </DropdownMenuItem>
          {canWrite ? (
            <DropdownMenuItem
              data-testid={AUDIENCE_TEST_IDS.createProperty}
              onSelect={onCreateProperty}
            >
              <Plus aria-hidden />
              {t(AUDIENCE_KEYS.more.createProperty)}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onSelect={onExport}>
            <Download aria-hidden />
            {t(AUDIENCE_KEYS.toolbar.export)}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
