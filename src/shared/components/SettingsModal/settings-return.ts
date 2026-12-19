import { isSettingsHash } from './settings-hash-grammar.ts';

/**
 * Where closing Settings may go Back to (Round 2 #5). An in-app opener pushes
 * `#settings/…` onto the page it is on, so the entry before it is that page and
 * Back closes Settings where the person was. A pasted link or a bookmark opens
 * Settings with some other entry before it — another page, another team's page
 * — and Back there left the page Settings was opened on. So Back is taken only
 * when this tab saw the entry before the current one hold this same page
 * (path + search) without Settings; otherwise closing clears the hash in place.
 *
 * The root-mounted `SettingsModalLazy` records every location the router
 * resolves, keyed by its history (one record per tab, gone on reload — an entry
 * from before a reload is unknown, so closing stays on the page) and by
 * TanStack's `__TSR_index`, which counts the entries of a tab. Pure bookkeeping,
 * no runtime imports beyond the hash grammar: it is on the first-paint chunk.
 */

/** The part of a router location this needs (TanStack's `ParsedLocation`). */
export interface SettingsReturnLocation {
  pathname: string;
  searchStr: string;
  hash: string;
  state: { __TSR_index?: number };
}

interface RecordedEntry {
  page: string;
  settings: boolean;
}

const entriesByHistory = new WeakMap<object, Map<number, RecordedEntry>>();

const pageOf = (location: SettingsReturnLocation) =>
  `${location.pathname}${location.searchStr}`;

/** Remember what the current history entry shows. */
export function recordHistoryEntry(
  history: object,
  location: SettingsReturnLocation,
): void {
  const index = location.state.__TSR_index;
  if (index === undefined) return;
  let entries = entriesByHistory.get(history);
  if (!entries) {
    entries = new Map();
    entriesByHistory.set(history, entries);
  }
  entries.set(index, { page: pageOf(location), settings: isSettingsHash(location.hash) });
}

/** True when Back from the current entry lands on this same page with Settings closed. */
export function closesByGoingBack(
  history: object,
  location: SettingsReturnLocation,
): boolean {
  const index = location.state.__TSR_index;
  if (index === undefined || index < 1) return false;
  const previous = entriesByHistory.get(history)?.get(index - 1);
  return (
    previous !== undefined && !previous.settings && previous.page === pageOf(location)
  );
}
