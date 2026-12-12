import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * New broadcast — leaf island (`/organization/$organizationSlug/broadcasts/create`).
 * A URL-driven bottom sheet over the list. The route reads with
 * `automation:read` so a viewer who lands here gets the design's toast
 * ("Viewers can't edit broadcasts") and the list, not the 403 page; the
 * editor itself needs `automation:update`, and meepzo-be enforces it.
 */
export const manifest = {
  segment: 'create',
  path: '/organization/$organizationSlug/broadcasts/create',
  title: 'New broadcast',
  testId: 'broadcast-create',
  permission: 'automation:read',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
