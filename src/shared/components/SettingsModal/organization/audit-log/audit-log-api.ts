import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import {
  fetchListPage,
  LIST_PAGE_SIZE,
  type ListPage,
} from '@/shared/api/fetch-list-page.ts';

/** One row of `GET /tenancy/organization/audit-logs` (audit.serializer.ts:130–145). */
const auditRowWire = z.object({
  id: z.string(),
  actor_user_id: z.string().nullable().optional(),
  action: z.string(),
  resource_type: z.string(),
  metadata: z.unknown().optional(),
  created_at: z.string(),
});

/** One audit log entry as the audit log panel shows it. */
export interface AuditEntry {
  id: string;
  actorUserId: string | null;
  action: string;
  name: string | null;
  createdAt: string;
}

/** A page size of 50, as the md's Load more (md:settings-audit-log.md:35). */
const AUDIT_PAGE_SIZE = LIST_PAGE_SIZE;

function nameOf(metadata: unknown): string | null {
  if (metadata && typeof metadata === 'object' && 'name' in metadata) {
    const name = (metadata as { name?: unknown }).name;
    return typeof name === 'string' && name.trim() ? name.trim() : null;
  }
  return null;
}

/** One page, newest first (keyset `after`); `audit-log:read` on magnozy-be. */
export async function listAuditLog(after?: string): Promise<ListPage<AuditEntry>> {
  const page = await fetchListPage(
    `${API_BASE_PATH}/tenancy/organization/audit-logs`,
    auditRowWire,
    'audit-logs',
    { limit: AUDIT_PAGE_SIZE, after },
  );
  return {
    ...page,
    rows: page.rows.map((row) => ({
      id: row.id,
      actorUserId: row.actor_user_id ?? null,
      action: row.action,
      name: nameOf(row.metadata),
      createdAt: row.created_at,
    })),
  };
}
