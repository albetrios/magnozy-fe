import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Automations — layout island (`/organization/$organizationSlug/automations`).
 * The app's home (D69): every automation of the current Instagram account. The create picker
 * and the builder are child routes that open their sheets over the list.
 */
export const manifest = {
  segment: 'automations',
  path: '/organization/$organizationSlug/automations',
  title: i18n.t('pageTitles.automations', { ns: I18N_NAMESPACES.common }),
  testId: 'automations-page',
  permission: 'automation:read',
  nav: { id: 'automations', section: 'automations' },
  kind: 'layout',
  children: ['create', '$automationId'],
} as const satisfies PageManifest;
