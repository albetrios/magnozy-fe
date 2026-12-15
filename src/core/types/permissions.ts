import { z } from 'zod';

/**
 * Organization-scoped permission codes, mirroring magnozy-be's permission catalog
 * (`GET /tenancy/permissions`, by category — every `*.permissions.ts` under its `src/domains/`):
 * the platform's codes (`organization:update`, `role:read`, …) and the app's per-resource
 * codes (`contact:read`, `automation:create`, …).
 *
 * These are granted to a user by their membership/role **within a specific
 * organization** and are resolved server-side. The client mirrors them only to
 * drive UX (hiding/disabling actions, gating routes) — never as the security
 * boundary. The backend always re-checks.
 *
 * Lives in `core/types/` (not `core/rbac/`) so the `lib` layer — e.g. the
 * route-island page manifest — can reference the permission type without
 * importing the RBAC engine (see fe-file-structure.mdc → Import Rules).
 */
export const organizationPermissionSchema = z.enum([
  // app
  'automation:create',
  'automation:delete',
  'automation:read',
  'automation:update',
  'channel-account:manage',
  'channel-account:read',
  'contact:delete',
  'contact:export',
  'contact:read',
  'contact:update',
  'instagram-account:manage',
  'instagram-account:read',
  'instagram-comment:manage',
  'instagram-webhook-event:read',
  // audit
  'audit-log:read',
  // billing
  'subscription:manage',
  'subscription:read',
  // notify
  'webhook:manage',
  'webhook:read',
  // tenancy
  'api-key:manage',
  'api-key:read',
  'notification-policy:manage',
  'notification-policy:read',
  'organization:delete',
  'organization:read',
  'organization:update',
  'membership:create',
  'membership:delete',
  'membership:read',
  'membership:update',
  'role:create',
  'role:delete',
  'role:read',
  'role:update',
  // upload
  'upload:manage',
]);

export type OrganizationPermission = z.infer<typeof organizationPermissionSchema>;
