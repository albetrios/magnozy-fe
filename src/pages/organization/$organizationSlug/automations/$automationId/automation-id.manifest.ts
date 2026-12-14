import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * One automation — layout island (`/organization/$organizationSlug/automations/$automationId`).
 * No page of its own: the index redirects to `edit` (routeTree), the builder sheet.
 */
export const manifest = {
  segment: '$automationId',
  path: '/organization/$organizationSlug/automations/$automationId',
  title: i18n.t('pageTitles.automation', { ns: I18N_NAMESPACES.common }),
  testId: 'automation-outlet',
  permission: 'automation:read',
  kind: 'layout',
  children: ['edit'],
} as const satisfies PageManifest;
