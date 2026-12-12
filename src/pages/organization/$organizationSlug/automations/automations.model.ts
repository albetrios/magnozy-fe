import type { AutomationsSearch, SortValue, StatusFilter } from './automations.search.ts';
import type { AutomationSort } from './shared/automation-api.ts';
import { type AutomationRow, displayStatusOf } from './shared/automation-contracts.ts';

/** The server sort behind each sort control value. */
export const SERVER_SORT: Record<SortValue, AutomationSort> = {
  newest: 'created_at',
  name: 'name',
  lastTriggered: 'last_triggered_at',
};

/** How many rows each status holds — the status menu's counts. */
export type StatusCounts = Record<StatusFilter | 'all', number>;

/** Pure: the counts per status over every row of the account. */
export function statusCounts(rows: readonly AutomationRow[]): StatusCounts {
  const counts: StatusCounts = {
    all: rows.length,
    live: 0,
    paused: 0,
    draft: 0,
    stopped: 0,
  };
  for (const row of rows) counts[displayStatusOf(row)] += 1;
  return counts;
}

/** Pure: the rows the controls let through — status, health, then a case-blind name search. */
export function filterRows(
  rows: readonly AutomationRow[],
  search: Pick<AutomationsSearch, 'status' | 'health' | 'q' | 'trigger_type'>,
): AutomationRow[] {
  const query = search.q?.toLowerCase() ?? '';
  return rows.filter((row) => {
    if (search.status && displayStatusOf(row) !== search.status) return false;
    if (search.health && row.health !== search.health) return false;
    if (search.trigger_type && !search.trigger_type.includes(row.triggerType))
      return false;
    return !query || row.name.toLowerCase().includes(query);
  });
}

/** Why the filtered list is empty — picks the empty state's title. */
export type EmptyReason = 'fresh' | 'search' | StatusFilter | 'health';

/** Pure: the empty state for a list with no rows to show, or `null` when rows show. */
export function emptyReason(
  total: number,
  shown: number,
  search: Pick<AutomationsSearch, 'status' | 'health' | 'q'>,
): EmptyReason | null {
  if (shown > 0) return null;
  if (total === 0) return 'fresh';
  if (search.q) return 'search';
  if (search.status) return search.status;
  return 'health';
}

/** Pure: the hero's numbers — live automations and runs started across the account. */
export function heroNumbers(rows: readonly AutomationRow[]): {
  live: number;
  runs: number;
} {
  let live = 0;
  let runs = 0;
  for (const row of rows) {
    if (row.status === 'live') live += 1;
    runs += row.runsStarted;
  }
  return { live, runs };
}

/** The live action a row offers: go live (draft), resume (paused) or pause (live). */
export type ToggleAction = 'goLive' | 'resume' | 'pause';

/** Pure: the row's toggle — pause a live one, resume a paused one, else go live. */
export function toggleActionOf(row: Pick<AutomationRow, 'status'>): ToggleAction {
  if (row.status === 'live') return 'pause';
  return row.status === 'paused' ? 'resume' : 'goLive';
}

/** Pure: the whole tapped percent a row shows — only a live row that has run, else `null`. */
export function tappedPercentOf(
  row: Pick<AutomationRow, 'status' | 'runsStarted' | 'tappedPercent'>,
): number | null {
  if (row.status !== 'live' || row.runsStarted === 0 || row.tappedPercent === null)
    return null;
  return Math.round(row.tappedPercent);
}
