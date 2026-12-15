import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Edit broadcast — leaf island
 * (`/organization/$organizationSlug/broadcasts/$broadcastId/edit`). The
 * editor sheet on a draft or scheduled broadcast. Read with
 * `automation:read` so viewers get the design's toast and the list; the
 * editor needs `automation:update` (magnozy-be enforces it).
 */
export const manifest = {
  segment: 'edit',
  path: '/organization/$organizationSlug/broadcasts/$broadcastId/edit',
  title: i18n.t('pageTitles.broadcastEdit', { ns: I18N_NAMESPACES.common }),
  testId: 'broadcast-edit',
  permission: 'automation:read',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
