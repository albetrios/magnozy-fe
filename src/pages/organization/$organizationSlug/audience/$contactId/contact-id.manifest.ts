import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Contact detail — leaf island (`/organization/$organizationSlug/audience/$contactId`).
 * One contact as a URL-driven drawer over the audience table: a right drawer
 * from 768px, a 76dvh ↔ full-height sheet below. Every role reads it; changes
 * need `contact:update`, Delete needs `contact:delete`.
 */
export const manifest = {
  segment: '$contactId',
  path: '/organization/$organizationSlug/audience/$contactId',
  title: i18n.t('pageTitles.contact', { ns: I18N_NAMESPACES.common }),
  testId: 'contact-drawer',
  permission: 'contact:read',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
