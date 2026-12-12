import { listIn, oneOf, queryOf } from '@/lib/routes/search-params.ts';

import { TRIGGER_TYPES, type TriggerType } from './shared/automation-contracts.ts';

/** The status control's values (`?status=`); absent = All. */
export const STATUS_FILTERS = ['live', 'paused', 'draft', 'stopped'] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

/** The health control's values (`?health=`); absent = Any. */
export const HEALTH_FILTERS = ['healthy', 'degraded', 'stopped'] as const;
export type HealthFilter = (typeof HEALTH_FILTERS)[number];

/** The sort control's values (`?sort=`); absent = Newest. */
export const SORT_VALUES = ['newest', 'name', 'lastTriggered'] as const;
export type SortValue = (typeof SORT_VALUES)[number];

/** Longest search kept in the URL. */
const SEARCH_MAX = 100;

/**
 * URL search params of `ORG/automations` (KICKOFF §5: `status, trigger_type, q, sort`, plus
 * `health`), consumed by routeTree's `validateSearch`. Every default is absent from the URL,
 * so a plain `/automations` is the default view.
 */
export interface AutomationsSearch {
  status?: StatusFilter;
  health?: HealthFilter;
  sort?: SortValue;
  q?: string;
  /** Kept for deep links; the list has no type control (automations.md › Notes). */
  trigger_type?: TriggerType[];
}

export function validateAutomationsSearch(
  search: Record<string, unknown>,
): AutomationsSearch {
  const sort = oneOf(SORT_VALUES, search.sort);
  return {
    status: oneOf(STATUS_FILTERS, search.status),
    health: oneOf(HEALTH_FILTERS, search.health),
    sort: sort === 'newest' ? undefined : sort,
    q: queryOf(search.q, SEARCH_MAX),
    trigger_type: listIn(TRIGGER_TYPES, search.trigger_type),
  };
}
