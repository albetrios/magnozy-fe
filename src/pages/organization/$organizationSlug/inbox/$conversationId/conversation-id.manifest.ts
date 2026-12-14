import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Conversation — leaf island (`/organization/$organizationSlug/inbox/$conversationId`).
 * The inbox's child pane: one conversation's header, messages and composer,
 * inside the inbox layout (a full-screen layer on phones).
 */
export const manifest = {
  segment: '$conversationId',
  path: '/organization/$organizationSlug/inbox/$conversationId',
  title: i18n.t('pageTitles.conversation', { ns: I18N_NAMESPACES.common }),
  testId: 'inbox-thread',
  permission: 'contact:read',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
