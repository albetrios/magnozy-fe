import {
  type Place,
  PLACES,
  START_OPTIONS,
  type StartOption,
} from '../../start-catalog.ts';

/** Pure: the place a digit key 1–7 picks, or `null`. */
export function placeOfKey(key: string): Place | null {
  const index = Number.parseInt(key, 10) - 1;
  return /^[1-7]$/.test(key) ? (PLACES[index] ?? null) : null;
}

/** Pure: the options matching a search over "{place} {title} {path} {short}" (case-blind). */
export function searchOptions(
  query: string,
  textOf: (option: StartOption) => string,
): StartOption[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return START_OPTIONS.filter((option) => textOf(option).toLowerCase().includes(needle));
}

/** Pure: the search results grouped by place, in place order, each with its first row's index. */
export function groupByPlace(
  options: readonly StartOption[],
): { place: Place; options: StartOption[]; offset: number }[] {
  let offset = 0;
  const groups: { place: Place; options: StartOption[]; offset: number }[] = [];
  for (const place of PLACES) {
    const inPlace = options.filter((option) => option.place === place);
    if (inPlace.length === 0) continue;
    groups.push({ place, options: inPlace, offset });
    offset += inPlace.length;
  }
  return groups;
}

/** Pure: how many from-scratch ways to start a place holds (the tab's count). */
export function scratchCount(place: Place): number {
  return START_OPTIONS.filter(
    (option) => option.place === place && option.kind === 'scratch',
  ).length;
}

/** Pure: the row a list arrow key moves to (wrapping off the ends goes back to the search). */
export function nextRowIndex(
  key: string,
  index: number,
  count: number,
): number | 'search' | null {
  switch (key) {
    case 'ArrowDown':
      return Math.min(index + 1, count - 1);
    case 'ArrowUp':
      return index === 0 ? 'search' : index - 1;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
