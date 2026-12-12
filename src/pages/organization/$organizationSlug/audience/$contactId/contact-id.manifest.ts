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
  title: 'Contact',
  testId: 'contact-drawer',
  permission: 'contact:read',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
