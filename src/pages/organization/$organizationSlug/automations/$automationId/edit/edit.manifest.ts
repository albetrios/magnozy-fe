import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Automation builder — leaf island
 * (`/organization/$organizationSlug/automations/$automationId/edit`), a bottom sheet over the
 * list (routeTree `dialog: true`). Viewers open it read-only (D8).
 */
export const manifest = {
  segment: 'edit',
  path: '/organization/$organizationSlug/automations/$automationId/edit',
  title: i18n.t('pageTitles.automationEdit', { ns: I18N_NAMESPACES.common }),
  testId: 'builder-sheet',
  permission: 'automation:read',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
