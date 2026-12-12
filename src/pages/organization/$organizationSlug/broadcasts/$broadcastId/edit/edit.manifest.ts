import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Edit broadcast — leaf island
 * (`/organization/$organizationSlug/broadcasts/$broadcastId/edit`). The
 * editor sheet on a draft or scheduled broadcast. Read with
 * `automation:read` so viewers get the design's toast and the list; the
 * editor needs `automation:update` (meepzo-be enforces it).
 */
export const manifest = {
  segment: 'edit',
  path: '/organization/$organizationSlug/broadcasts/$broadcastId/edit',
  title: 'Edit broadcast',
  testId: 'broadcast-edit',
  permission: 'automation:read',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
