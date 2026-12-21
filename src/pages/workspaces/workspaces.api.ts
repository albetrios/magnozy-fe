import { API_BASE_PATH } from '@/core/config/constants.ts';
import { fetchAllPages } from '@/shared/api/fetch-all-pages.ts';
import { toOrganizationStatus } from '@/shared/store/useOrganizationStore/index.ts';

import { type WorkspaceCard, workspaceCardWire } from './workspaces.contracts.ts';

/** Every workspace the caller belongs to, in membership order, as cards. */
export async function fetchWorkspaceCards(): Promise<WorkspaceCard[]> {
  const rows = await fetchAllPages(
    `${API_BASE_PATH}/users/me/organizations`,
    workspaceCardWire,
    'organizations',
  );
  return rows.flatMap((row) =>
    row.slug === null
      ? []
      : [
          {
            id: row.id,
            name: row.name,
            slug: row.slug,
            logoColor: row.logo_color,
            roleName: row.role?.name ?? null,
            liveAutomations: row.live_automations_count,
            paused: toOrganizationStatus(row.status) === 'suspended',
          },
        ],
  );
}
