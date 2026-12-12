import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Inbox — layout island (`/organization/$organizationSlug/inbox`). The team
 * inbox: the conversation list, with the open conversation as its child pane
 * (`$conversationId/`). Every role reads it; writing needs `contact:update`.
 */
export const manifest = {
  segment: 'inbox',
  path: '/organization/$organizationSlug/inbox',
  title: i18n.t('pageTitles.inbox', { ns: I18N_NAMESPACES.common }),
  testId: 'inbox-page',
  permission: 'contact:read',
  nav: { id: 'inbox', section: 'inbox' },
  kind: 'layout',
  children: ['$conversationId'],
} as const satisfies PageManifest;
