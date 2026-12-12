import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Organization shell — layout island (`/organization/$organizationSlug`).
 * Guard boundary for everything org-scoped: auth → membership/context sync →
 * status. Renders the shared AppLayout (sidebar, header, Outlet).
 */
export const manifest = {
  segment: '$organizationSlug',
  path: '/organization/$organizationSlug',
  title: i18n.t('pageTitles.workspace', { ns: I18N_NAMESPACES.common }),
  testId: 'app-layout',
  permission: null,
  kind: 'layout',
  children: [
    'automations',
    'inbox',
    'audience',
    'broadcasts',
    'connect',
    'paused',
    'forbidden',
  ],
} as const satisfies PageManifest;
