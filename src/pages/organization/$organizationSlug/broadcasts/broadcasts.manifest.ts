import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Broadcasts — layout island (`/organization/$organizationSlug/broadcasts`).
 * The active Instagram account's broadcasts as cards by status. Every role
 * reads them (magnozy-be: `automation:read`); creating, editing, cancelling
 * and deleting need `automation:update` (viewers get the read-only banner).
 */
export const manifest = {
  segment: 'broadcasts',
  path: '/organization/$organizationSlug/broadcasts',
  title: i18n.t('pageTitles.broadcasts', { ns: I18N_NAMESPACES.common }),
  testId: 'broadcasts-page',
  permission: 'automation:read',
  nav: { id: 'broadcasts', section: 'broadcasts' },
  kind: 'layout',
  children: ['create', '$broadcastId'],
} as const satisfies PageManifest;
