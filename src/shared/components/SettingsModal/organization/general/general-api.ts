import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

const ORG_API = `${API_BASE_PATH}/tenancy/organization`;

/** The drop's name cap (H:7673, md:settings-general); magnozy-be allows more. */
export const WORKSPACE_NAME_MAX = 40;

/**
 * Zod schema for a workspace name: trimmed, non-empty and at most `WORKSPACE_NAME_MAX`
 * characters.
 */
export const workspaceNameSchema = z.string().trim().min(1).max(WORKSPACE_NAME_MAX);

/** The typed-name confirm: an exact match of the workspace name (trimmed). */
export function matchesWorkspaceName(typed: string, name: string): boolean {
  return typed.trim() === name.trim() && name.trim().length > 0;
}

/** A person's first name for "Transfer to {First}". */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

/**
 * Hand the workspace to another active member (`POST …/transfer-ownership`,
 * membership.routes.ts:252): owner only, recent step-up, idempotency key; the former
 * owner becomes Admin.
 */
export async function transferOwnership(newOwnerUserId: string): Promise<void> {
  await apiClient.post(`${ORG_API}/transfer-ownership`, {
    new_owner_user_id: newOwnerUserId,
  });
}

/** Delete the active workspace (`DELETE /tenancy/organization`): owner only, recent step-up. */
export async function deleteWorkspace(): Promise<void> {
  await apiClient.delete(ORG_API);
}
