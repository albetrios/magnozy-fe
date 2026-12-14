import type { AccessContext } from '@/core/rbac/policies.ts';
import type { OrganizationType } from '@/shared/tenancy/me-context.ts';

import { canViewSettingsSection } from './settings-permissions.ts';
import type {
  OrganizationSettingsSection,
  SettingsSectionRef,
} from './settings-sections.ts';
import { PERSONAL_WORKSPACE_SECTIONS, sectionsForOrgType } from './settings-sections.ts';

/**
 * What decides whether a settings location may open: organization context and type,
 * deployment mode, role and permissions.
 */
export interface SettingsResolveContext {
  hasOrganizationContext: boolean;
  orgType: OrganizationType | undefined;
  /** When false (personal-only deployment), organization settings never open. */
  teamOrganizations: boolean;
  role: AccessContext['role'];
  permissions: AccessContext['permissions'];
}

/** Whether the signed-in user may open this settings location right now. */
export function isSettingsSectionAvailable(
  ref: SettingsSectionRef,
  ctx: SettingsResolveContext,
): boolean {
  if (!canViewSettingsSection(ref, { role: ctx.role, permissions: ctx.permissions })) {
    return false;
  }

  if (ref.scope !== 'organization') return true;

  if (!ctx.hasOrganizationContext) return false;

  const section = ref.section as OrganizationSettingsSection;
  if (!ctx.teamOrganizations) return PERSONAL_WORKSPACE_SECTIONS.includes(section);

  if (ctx.orgType) return sectionsForOrgType(ctx.orgType).includes(section);

  return true;
}

/**
 * Map a parsed settings hash to an openable section. Stale, mistyped, or
 * unavailable deep links fall back to `fallback` (typically the first visible
 * nav item).
 */
export function resolveSettingsSection(
  ref: SettingsSectionRef,
  ctx: SettingsResolveContext,
  fallback: SettingsSectionRef,
): SettingsSectionRef {
  return isSettingsSectionAvailable(ref, ctx) ? ref : fallback;
}
