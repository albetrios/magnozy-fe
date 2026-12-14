import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Audience — layout island (`/organization/$organizationSlug/audience`). The
 * contacts of the active Instagram account: a table with filters, columns,
 * tags and bulk actions; the contact opens as its child drawer
 * (`$contactId/`). Every role reads it; writing needs `contact:update`.
 */
export const manifest = {
  segment: 'audience',
  path: '/organization/$organizationSlug/audience',
  title: i18n.t('pageTitles.audience', { ns: I18N_NAMESPACES.common }),
  testId: 'audience-page',
  permission: 'contact:read',
  nav: { id: 'audience', section: 'audience' },
  kind: 'layout',
  children: ['$contactId'],
} as const satisfies PageManifest;
