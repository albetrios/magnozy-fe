import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/** The Dashboard's copy: its own namespace, loaded with its route. */
export const DASHBOARD_NS = I18N_NAMESPACES.dashboard;

/** Key paths in `dashboard.json`. */
export const DASHBOARD_KEYS = {
  title: 'title',
  emptyDescription: 'empty.description',
} as const;

/** Stable selectors for tests and E2E. */
export const DASHBOARD_TEST_IDS = {
  page: 'dashboard-page',
} as const;
