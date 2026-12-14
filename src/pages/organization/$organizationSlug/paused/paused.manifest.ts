import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Paused — leaf island (`/organization/$organizationSlug/paused`, D10 — formerly
 * `suspended`, which now redirects here). Blocked state for suspended / lapsed
 * organizations; target of `requireActiveOrganization`.
 */
export const manifest = {
  segment: 'paused',
  path: '/organization/$organizationSlug/paused',
  title: i18n.t('pageTitles.paused', { ns: I18N_NAMESPACES.common }),
  testId: 'suspended-page',
  permission: null,
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
