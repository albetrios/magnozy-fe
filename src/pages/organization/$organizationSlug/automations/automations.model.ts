import type { AutomationsSearch, SortValue, StatusFilter } from './automations.search.ts';
import type { AutomationSort } from './shared/automation-api.ts';
import {
  type AnsweringContext,
  type AutomationRow,
  BACKFILL_TRIGGER_TYPES,
  displayStatusOf,
  isHeldBack,
  type TriggerType,
} from './shared/automation-contracts.ts';

/** The server sort behind each sort control value. */
export const SERVER_SORT: Record<SortValue, AutomationSort> = {
  newest: 'created_at',
  name: 'name',
  lastTriggered: 'last_triggered_at',
};

/** How many rows each status holds — the status menu's counts. */
export type StatusCounts = Record<StatusFilter | 'all', number>;

/** Pure: the status control's value a row is listed under — what its pill says, held back as one. */
function statusFilterOf(row: AutomationRow, context: AnsweringContext): StatusFilter {
  const status = displayStatusOf(row, context);
  return isHeldBack(status) ? 'notAnswering' : status;
}

/** Pure: the counts per status over every row of the account. */
export function statusCounts(
  rows: readonly AutomationRow[],
  context: AnsweringContext,
): StatusCounts {
  const counts: StatusCounts = {
    all: rows.length,
    live: 0,
    notAnswering: 0,
    paused: 0,
    draft: 0,
    stopped: 0,
  };
  for (const row of rows) counts[statusFilterOf(row, context)] += 1;
  return counts;
}

/** Pure: the rows the controls let through — status, health, then a case-blind name search. */
export function filterRows(
  rows: readonly AutomationRow[],
  search: Pick<AutomationsSearch, 'status' | 'health' | 'q' | 'trigger_type'>,
  context: AnsweringContext,
): AutomationRow[] {
  const query = search.q?.toLowerCase() ?? '';
  return rows.filter((row) => {
    if (search.status && statusFilterOf(row, context) !== search.status) return false;
    if (search.health && row.health !== search.health) return false;
    if (search.trigger_type && !search.trigger_type.includes(row.triggerType))
      return false;
    return !query || row.name.toLowerCase().includes(query);
  });
}

/** Why the filtered list is empty — picks the empty state's title. */
export type EmptyReason = 'fresh' | 'search' | StatusFilter | 'heldBack' | 'health';

/**
 * Pure: the empty state for a list with no rows to show, or `null` when rows show. `heldBack`: Live
 * is picked and live ones exist (`notAnswering`), but none answers now — not "nothing is live yet".
 */
export function emptyReason(
  total: number,
  shown: number,
  search: Pick<AutomationsSearch, 'status' | 'health' | 'q'>,
  notAnswering = 0,
): EmptyReason | null {
  if (shown > 0) return null;
  if (total === 0) return 'fresh';
  if (search.q) return 'search';
  if (search.status === 'live' && notAnswering > 0) return 'heldBack';
  if (search.status) return search.status;
  return 'health';
}

/**
 * Pure: the hero's numbers across the account, as the status control counts them — the automations
 * that answer now (live, not stopped, not held back), the stopped ones, the live ones held back by
 * the paused account or their dates (AU-L2, AU-S1), and the runs started.
 */
export function heroNumbers(
  rows: readonly AutomationRow[],
  context: AnsweringContext,
): {
  live: number;
  stopped: number;
  heldBack: number;
  runs: number;
} {
  const { live, stopped, notAnswering } = statusCounts(rows, context);
  return {
    live,
    stopped,
    heldBack: notAnswering,
    runs: rows.reduce((runs, row) => runs + row.runsStarted, 0),
  };
}

/** The live action a row offers: go live (draft), resume (paused) or pause (live). */
export type ToggleAction = 'goLive' | 'resume' | 'pause';

/** Pure: the row's toggle — pause a live one, resume a paused one, else go live. */
export function toggleActionOf(row: Pick<AutomationRow, 'status'>): ToggleAction {
  if (row.status === 'live') return 'pause';
  return row.status === 'paused' ? 'resume' : 'goLive';
}

/**
 * Pure: whether the row offers "Answer missed comments" — a live automation that starts on a
 * post's or an ad's comments and has not stopped by itself (magnozy-be leaves such a one out, and refuses any other: `automation_not_live`,
 * `automation_backfill_not_supported`).
 */
export function canAnswerMissedComments(
  row: Pick<AutomationRow, 'status' | 'triggerType' | 'stoppedReason'>,
): boolean {
  return (
    row.status === 'live' &&
    row.stoppedReason === null &&
    (BACKFILL_TRIGGER_TYPES as readonly TriggerType[]).includes(row.triggerType)
  );
}

/** Pure: the whole tapped percent a row shows — only a live row that has run, else `null`. */
export function tappedPercentOf(
  row: Pick<AutomationRow, 'status' | 'runsStarted' | 'tappedPercent'>,
): number | null {
  if (row.status !== 'live' || row.runsStarted === 0 || row.tappedPercent === null)
    return null;
  return Math.round(row.tappedPercent);
}

/** A relative time's unit (automations.md › Relative time format). */
export type AgoUnit = 'now' | 'minutes' | 'hours' | 'days';

/**
 * Pure: how long ago `iso` was, in the list's short form — "just now" under a minute, then
 * whole minutes, hours, and days ("10m ago", "1h ago", "3d ago").
 */
export function agoOf(
  iso: string,
  now: number = Date.now(),
): { unit: AgoUnit; value: number } {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (!Number.isFinite(minutes) || minutes < 1) return { unit: 'now', value: 0 };
  if (minutes < 60) return { unit: 'minutes', value: minutes };
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return { unit: 'hours', value: hours };
  return { unit: 'days', value: Math.floor(hours / 24) };
}

/**
 * The "Worth adding next" ways to start, in priority order (automations.md › Worth adding
 * next). New follower is left out (D11).
 */
const IDEA_TRIGGERS = [
  'first_message',
  'default_reply',
  'story_mention',
  'ref_link',
  'starter_question',
  'ad_message',
  'live_comment',
  'shared_post',
  'story_reply',
  'comment',
  'dm_keyword',
  'ad_comment',
] as const satisfies readonly TriggerType[];

/**
 * Pure: up to three of the ways to start magnozy-be suggests (no live automation of the account
 * uses them — `GET /app/automations/suggestions`), in this list's priority order.
 */
export function ideasFor(suggested: readonly TriggerType[], max = 3): TriggerType[] {
  const unused = new Set(suggested);
  return IDEA_TRIGGERS.filter((trigger) => unused.has(trigger)).slice(0, max);
}
