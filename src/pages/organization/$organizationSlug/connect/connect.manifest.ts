import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Connect Instagram — leaf island (`/organization/$organizationSlug/connect`). A URL-driven
 * bottom sheet (D7); Owners and Admins only (`channel-account:manage`, magnozy-be routes 1–3).
 */
export const manifest = {
  segment: 'connect',
  path: '/organization/$organizationSlug/connect',
  title: i18n.t('pageTitles.connect', { ns: I18N_NAMESPACES.common }),
  testId: 'connect-sheet',
  permission: 'channel-account:manage',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
