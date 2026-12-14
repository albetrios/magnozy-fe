import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Forbidden — leaf island (`/organization/$organizationSlug/forbidden`, D10 —
 * formerly `/unauthorized`, which now redirects here). The no-access mood: a
 * member reached a surface their role does not open.
 */
export const manifest = {
  segment: 'forbidden',
  path: '/organization/$organizationSlug/forbidden',
  title: i18n.t('pageTitles.forbidden', { ns: I18N_NAMESPACES.common }),
  testId: 'forbidden-page',
  permission: null,
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
