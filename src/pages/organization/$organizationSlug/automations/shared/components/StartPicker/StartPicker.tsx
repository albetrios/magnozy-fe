import { type KeyboardEvent, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { AlertCircle, Search, X } from '@/shared/icons/index.ts';

import { usePlanLocks } from '../../hooks/usePlanLocks/index.ts';
import {
  type Place,
  PLACE_LOOK,
  placeFill,
  PLACES_WITH_NOTE,
  START_OPTIONS,
  type StartOption,
} from '../../start-catalog.ts';
import { PlaceNav } from './PlaceNav.tsx';
import {
  AUTOMATIONS_NS,
  START_PICKER_KEYS as KEYS,
  START_PICKER_TEST_IDS as IDS,
} from './start-picker.constants.ts';
import {
  groupByPlace,
  nextRowIndex,
  placeOfKey,
  searchOptions,
} from './start-picker.model.ts';
import { StartRow, type StartRowProps } from './StartRow.tsx';

/** Pure: the place a bare digit key names (no modifier held), or `null`. */
function shortcutPlaceOf(
  event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey'>,
) {
  if (event.metaKey || event.ctrlKey || event.altKey) return null;
  return placeOfKey(event.key);
}

/**
 * Props for the start picker dialog: open state, the account handle, create or switch
 * mode, the opening place and the pick handler.
 */
export interface StartPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The current account's handle; `null` reads "this account". */
  handle: string | null;
  /** `switch`: the builder's "Change" — another lead, opens on the current trigger's place. */
  mode?: 'create' | 'switch';
  initialPlace?: Place;
  onPick: (option: StartOption) => void;
}

const SEARCH_MAX = 100;

/**
 * "New automation" (new-automation.md, L25): a 900px bottom sheet — header with the search,
 * the seven places (keys 1–7 when focus is not in a field) and the place's ready-made and
 * from-scratch rows. Searching lists every match grouped by place. Arrow keys walk the rows;
 * ArrowUp on the first row goes back to the search.
 */
export function StartPicker({
  open,
  onOpenChange,
  handle,
  mode = 'create',
  initialPlace = 'post',
  onPick,
}: StartPickerProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const [place, setPlace] = useState<Place>(initialPlace);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const searching = query.trim() !== '';
  const planLocks = usePlanLocks();
  // "Change" takes only the way to start from a pick, never its paid step (AU-L3).
  const locks = mode === 'create' ? planLocks : undefined;

  const choosePlace = (value: Place) => {
    setPlace(value);
    setQuery('');
  };

  const rows = () => [
    ...(paneRef.current?.querySelectorAll<HTMLButtonElement>('[data-start-row]') ?? []),
  ];

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target === searchRef.current) {
      // Keys 1–7 switch place while the search is empty (D25): the auto-focused search
      // must not swallow the shortcut, so the digit never reaches the field.
      const emptyPlace = query === '' ? shortcutPlaceOf(event) : null;
      if (emptyPlace) {
        event.preventDefault();
        choosePlace(emptyPlace);
        return;
      }
      const list = rows();
      if (event.key === 'ArrowDown') list[0]?.focus();
      if (event.key === 'ArrowUp') list.at(-1)?.focus();
      return;
    }
    if (target.matches('input, textarea, select')) return;
    const keyPlace = placeOfKey(event.key);
    if (keyPlace) {
      choosePlace(keyPlace);
      return;
    }
    const list = rows();
    const index = list.indexOf(target as HTMLButtonElement);
    if (index < 0) return;
    const next = nextRowIndex(event.key, index, list.length);
    if (next === null) return;
    event.preventDefault();
    const row = next === 'search' ? searchRef.current : list[next];
    row?.focus();
    row?.scrollIntoView?.({ block: 'nearest' });
  };

  // The header names the account as the screens print it (`@nora.atelier`).
  let who = t(KEYS.noAccount);
  if (handle) who = handle.startsWith('@') ? handle : `@${handle}`;
  const textOf = (option: StartOption) =>
    [
      t(KEYS.placeTab(option.place)),
      t(KEYS.rowTitle(option.id)),
      t(KEYS.rowPath(option.id)),
      t(KEYS.rowShort(option.id)),
    ].join(' ');

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent
        size="picker"
        data-testid={IDS.sheet}
        aria-label={t(KEYS.aria)}
        onKeyDown={onKeyDown}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          searchRef.current?.focus();
        }}
        className="h-[min(92dvh,56.25rem)] max-md:h-[88dvh] md:data-[vaul-drawer-direction=bottom]:max-h-[92dvh]"
      >
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label={t(KEYS.close)}
          title={t(KEYS.closeTip)}
          data-testid={IDS.close}
          data-slot="icon-button"
          className="text-foreground hover:bg-foreground/8 absolute end-4 top-5 z-10 flex size-10 items-center justify-center rounded-md max-md:size-11"
        >
          <X aria-hidden className="size-4.25" />
        </button>
        <header className="border-border flex flex-wrap items-center gap-x-4.5 gap-y-2.5 border-b ps-4 pe-16 pt-2 pb-4 md:ps-6 md:pe-18">
          <div className="min-w-0">
            <BottomSheetTitle className="text-xl leading-tight font-extrabold tracking-[-.04em]">
              {t(KEYS.title)}
            </BottomSheetTitle>
            <BottomSheetDescription className="text-muted-foreground mt-0.75 text-[0.8125rem] leading-snug">
              {t(mode === 'switch' ? KEYS.leadSwitch : KEYS.lead, { handle: who })}
            </BottomSheetDescription>
          </div>
          <div className="relative ms-auto min-w-50 flex-[0_1_16.875rem] max-md:-me-12 max-md:flex-[1_1_100%]">
            <Search
              aria-hidden
              className="text-muted-foreground pointer-events-none absolute start-3.25 top-1/2 size-4 -translate-y-1/2"
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              maxLength={SEARCH_MAX}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t(KEYS.searchPlaceholder)}
              aria-label={t(KEYS.searchAria)}
              data-testid={IDS.search}
              data-slot="input"
              className="bg-background border-border focus:border-primary min-h-10 w-full rounded-md border-[1.5px] py-2 ps-9 pe-3 text-sm outline-none focus:shadow-[0_0_0_3px_var(--color-accent)] max-md:min-h-12"
            />
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <PlaceNav
            place={searching ? null : place}
            panelId={panelId}
            onPlace={choosePlace}
          />
          <div
            ref={paneRef}
            id={panelId}
            role="tabpanel"
            aria-label={searching ? t(KEYS.searchResults) : t(KEYS.placeTab(place))}
            className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain px-4 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0rem))] md:px-5 md:pb-6"
          >
            {searching ? (
              <SearchResults
                query={query}
                options={searchOptions(query, textOf)}
                locks={locks}
                onPick={onPick}
              />
            ) : (
              <PlacePane place={place} locks={locks} onPick={onPick} />
            )}
          </div>
        </div>
      </BottomSheetContent>
    </BottomSheet>
  );
}

function PlacePane({
  place,
  locks,
  onPick,
}: Pick<StartRowProps, 'locks'> & {
  place: Place;
  onPick: (option: StartOption) => void;
}) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const { icon: Icon } = PLACE_LOOK[place];
  const options = START_OPTIONS.filter((option) => option.place === place);
  const recipes = options.filter((option) => option.kind === 'recipe');
  const scratch = options.filter((option) => option.kind === 'scratch');
  const note = PLACES_WITH_NOTE.find((value) => value === place);
  return (
    <>
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className={cn(
            'text-hard flex size-10 flex-none -rotate-4 items-center justify-center rounded-md',
            placeFill(place).bg,
          )}
        >
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0">
          <h3 className="font-heading text-[1.1875rem] leading-tight font-extrabold tracking-tight">
            {t(KEYS.placeTitle(place))}
          </h3>
          <p className="text-muted-foreground text-[0.8125rem]">
            {t(KEYS.placeDescription(place))}
          </p>
        </div>
      </div>
      {note ? (
        <p className="bg-tone-butter/30 flex items-start gap-2 rounded-xl px-3 py-2 text-[0.78125rem] leading-snug">
          <AlertCircle aria-hidden className="mt-0.5 size-3.5 flex-none" />
          {t(KEYS.note(note))}
        </p>
      ) : null}
      {recipes.length > 0 ? (
        <>
          <h4 className="text-muted-foreground mt-1.5 text-[0.78125rem] font-bold">
            {t(KEYS.recipes)}
          </h4>
          <RowList options={recipes} start={0} locks={locks} onPick={onPick} />
          <h4 className="text-muted-foreground mt-2.5 text-[0.78125rem] font-bold">
            {t(KEYS.scratch)}
          </h4>
        </>
      ) : null}
      <RowList
        options={scratch}
        start={Math.max(recipes.length, 3)}
        locks={locks}
        onPick={onPick}
      />
    </>
  );
}

function SearchResults({
  query,
  options,
  locks,
  onPick,
}: Pick<StartRowProps, 'locks'> & {
  query: string;
  options: StartOption[];
  onPick: (option: StartOption) => void;
}) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  if (options.length === 0) {
    return (
      <div data-testid={IDS.empty} className="px-3 py-10 text-center">
        <p className="font-heading text-lg font-extrabold">{t(KEYS.emptyTitle)}</p>
        <p className="text-muted-foreground mt-1 text-[0.84375rem]">
          {t(KEYS.emptyBody, { query: query.trim() })}
        </p>
      </div>
    );
  }
  return groupByPlace(options).map((group) => {
    return (
      <section key={group.place} className="flex flex-col gap-2">
        <h3 className="flex items-center gap-2 text-[0.8125rem] font-bold">
          <span
            aria-hidden
            className={cn(
              'border-hard/20 size-2.75 translate-y-px rounded-[calc(var(--radius-xs)*0.66)] border',
              placeFill(group.place).bg,
            )}
          />
          {t(KEYS.placeTab(group.place))}
          <span className="text-muted-foreground font-medium">
            {t(KEYS.placeDescription(group.place))}
          </span>
        </h3>
        <RowList
          options={group.options}
          start={group.offset}
          locks={locks}
          onPick={onPick}
        />
      </section>
    );
  });
}

function RowList({
  options,
  start,
  locks,
  onPick,
}: Pick<StartRowProps, 'locks'> & {
  options: StartOption[];
  start: number;
  onPick: (option: StartOption) => void;
}) {
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      {options.map((option, index) => (
        <li key={option.id}>
          <StartRow option={option} index={start + index} locks={locks} onPick={onPick} />
        </li>
      ))}
    </ul>
  );
}
