import type { AccessContext, OrganizationPermission } from '@/core/rbac/policies.ts';
import { hasPermission } from '@/core/rbac/policies.ts';
import type { AccessCheck } from '@/shared/hooks/useCan/index.ts';

import { isSettingsModuleEnabled } from './settings-modules.ts';
import type {
  OrganizationSettingsSection,
  SettingsSectionRef,
} from './settings-sections.ts';

/**
 * Permission gating for settings sections. Route guards never see hash state,
 * so the modal enforces RBAC itself — reusing `core/rbac` policies, never
 * forking them. Every workspace section is gated on the permission magnozy-be
 * enforces for reading it; the "You" sections need only a signed-in user.
 */
const ORGANIZATION_SECTION_PERMISSION: Record<
  OrganizationSettingsSection,
  OrganizationPermission
> = {
  general: 'organization:read',
  members: 'membership:read',
  roles: 'role:read',
  // Owners and admins only (`canBill`, H:5474–5475; D63, D68).
  billing: 'subscription:manage',
  'api-keys': 'api-key:read',
  'audit-log': 'audit-log:read',
  'connected-accounts': 'channel-account:read',
};

/**
 * Who sees the webhooks section below API keys (D16): `webhook:read`, in a team
 * organization. One check for the panel and its head row.
 */
export const INTEGRATIONS_WEBHOOKS_CHECK = {
  permission: 'webhook:read',
  teamOrganizationOnly: true,
} as const satisfies AccessCheck;

/**
 * Whether the signed-in user may view a settings section: account sections always,
 * organization sections by permission, and never a disabled module.
 */
export function canViewSettingsSection(
  ref: SettingsSectionRef,
  ctx: AccessContext,
): boolean {
  if (!isSettingsModuleEnabled(ref)) return false;

  if (ref.scope === 'account') return true;
  return hasPermission(
    ctx,
    ORGANIZATION_SECTION_PERMISSION[ref.section as OrganizationSettingsSection],
  );
}
