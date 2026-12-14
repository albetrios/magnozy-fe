import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * One broadcast — layout island
 * (`/organization/$organizationSlug/broadcasts/$broadcastId`): the report of
 * a sending or sent broadcast as a bottom sheet over the list, and the
 * parent of `edit/`. Every role reads it.
 */
export const manifest = {
  segment: '$broadcastId',
  path: '/organization/$organizationSlug/broadcasts/$broadcastId',
  title: i18n.t('pageTitles.broadcastReport', { ns: I18N_NAMESPACES.common }),
  testId: 'broadcast-report',
  permission: 'automation:read',
  kind: 'layout',
  children: ['edit'],
} as const satisfies PageManifest;
