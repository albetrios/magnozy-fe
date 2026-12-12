import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * One broadcast — layout island
 * (`/organization/$organizationSlug/broadcasts/$broadcastId`): the report of
 * a sending or sent broadcast as a bottom sheet over the list, and the
 * parent of `edit/`. Every role reads it.
 */
export const manifest = {
  segment: '$broadcastId',
  path: '/organization/$organizationSlug/broadcasts/$broadcastId',
  title: 'Broadcast report',
  testId: 'broadcast-report',
  permission: 'automation:read',
  kind: 'layout',
  children: ['edit'],
} as const satisfies PageManifest;
