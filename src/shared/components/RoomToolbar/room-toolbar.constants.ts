import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/**
 * The room toolbar's copy lives in `app` (`APP_NS`): that namespace
 * loads with the organization shell, and every room renders inside it — so
 * the chrome stays off the entry bundle (English `common` ships in it).
 */
export const ROOM_TOOLBAR_NS = I18N_NAMESPACES.app;

/** Toolbar chrome (KICKOFF §3.5 List toolbar). */
export const ROOM_TOOLBAR_KEYS = {
  more: 'roomToolbar.more',
  moreSections: 'roomToolbar.moreSections',
  searchTitle: 'roomToolbar.searchTitle',
  moreCreate: 'roomToolbar.moreCreate',
} as const;

/** Stable selectors for a toolbar's tabs and search, by the room's test-id prefix. */
export function roomToolbarTestIds(prefix: string) {
  return {
    toolbar: `${prefix}-toolbar`,
    tabs: `${prefix}-tabs`,
    tab: (id: string) => `${prefix}-tab-${id}`,
    tabsMore: `${prefix}-tabs-more`,
    search: `${prefix}-search`,
    filters: `${prefix}-filters`,
    filtersTrigger: `${prefix}-filters-trigger`,
    filtersClear: `${prefix}-filters-clear`,
    filtersClearAll: `${prefix}-filters-clear-all`,
    filtersSave: `${prefix}-filters-save`,
    filtersApply: `${prefix}-filters-apply`,
    primary: (id: string) => `${prefix}-${id}`,
    primaryMenu: `${prefix}-new-menu`,
    fab: `${prefix}-fab`,
  } as const;
}
