import type { RoleKey } from '@/shared/components/SettingsModal/account/account-roles.ts';
import { SETTINGS_KEYS } from '@/shared/components/SettingsModal/settings.constants.ts';

const R = SETTINGS_KEYS.panels.roles.page;

/** One permission line: its label key and the roles that hold it (H:7747 PERMS). */
interface RolePermission {
  label: string;
  roles: readonly RoleKey[];
}
/** One group of rows in the roles permission matrix. */
export interface RolePermissionGroup {
  label: string;
  permissions: readonly RolePermission[];
}

const OAEV: readonly RoleKey[] = ['owner', 'admin', 'editor', 'viewer'];
const OAE: readonly RoleKey[] = ['owner', 'admin', 'editor'];
const OA: readonly RoleKey[] = ['owner', 'admin'];
const O: readonly RoleKey[] = ['owner'];

/**
 * The fixed four-role matrix (D17), as the drop states it. Read-only product copy: the
 * roles are system roles magnozy-be seeds, and custom roles are off.
 */
export const ROLE_MATRIX: readonly RolePermissionGroup[] = [
  {
    label: R.groupAutomations,
    permissions: [
      { label: R.permSeeAutomations, roles: OAEV },
      { label: R.permBuildAutomations, roles: OAE },
      { label: R.permLiveAutomations, roles: OAE },
    ],
  },
  {
    label: R.groupAudience,
    permissions: [
      { label: R.permSeeAudience, roles: OAEV },
      { label: R.permManageAudience, roles: OAE },
      { label: R.permExportAudience, roles: OA },
    ],
  },
  {
    label: R.groupWorkspace,
    permissions: [
      { label: R.permConnect, roles: OA },
      { label: R.permMembers, roles: OA },
      { label: R.permBilling, roles: OA },
      { label: R.permDelete, roles: O },
    ],
  },
];

const ALL_PERMISSIONS = ROLE_MATRIX.flatMap((group) => group.permissions);

/** "{yes} of {total} permissions" for a role (H:7760). */
export function roleScore(role: RoleKey): { allowed: number; total: number } {
  return {
    allowed: ALL_PERMISSIONS.filter((permission) => permission.roles.includes(role))
      .length,
    total: ALL_PERMISSIONS.length,
  };
}

/** Every permission line in order, for the pips. */
export function rolePips(role: RoleKey): boolean[] {
  return ALL_PERMISSIONS.map((permission) => permission.roles.includes(role));
}
