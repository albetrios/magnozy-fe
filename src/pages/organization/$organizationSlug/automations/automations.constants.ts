import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/**
 * Automations' copy. A placeholder island (L12): it borrows the retiring
 * `dashboard` namespace until the Automations build registers its own.
 */
export const AUTOMATIONS_NS = I18N_NAMESPACES.dashboard;

/** Key paths in the namespace. */
export const AUTOMATIONS_KEYS = {
  title: 'automations.title',
  empty: 'automations.empty',
} as const;

/** Stable selectors for tests and E2E. */
export const AUTOMATIONS_TEST_IDS = {
  page: 'automations-page',
} as const;
