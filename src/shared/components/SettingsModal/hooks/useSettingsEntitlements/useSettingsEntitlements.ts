import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { billingQueryKeys } from '@/shared/api/billing-query-keys.ts';
import { isHttpError } from '@/shared/errors/HttpError.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

/**
 * The slice of `GET /billing/entitlements` Settings reads (magnozy-be
 * `entitlement.routes.ts:33`): the plan's name, its feature switches and the DMs used
 * this month. `audit_log` is the Studio switch that opens the Audit log (D22, L49).
 * `direct_messages.starts_on` is the count's real first day (magnozy-be lane eleven, #23):
 * optional, so an answer from a server without it still reads.
 */
export const settingsEntitlementsSchema = z.object({
  features: z
    .object({
      feature_switches: z.record(z.string(), z.boolean()).optional(),
    })
    .nullable(),
  limits: z
    .object({
      direct_messages: z
        .object({
          used: z.number(),
          resets_on: z.string(),
          starts_on: z.string().optional(),
        })
        .optional(),
    })
    .partial()
    .optional(),
  plan: z.object({ id: z.string(), name: z.string() }).nullable(),
});

/**
 * The active workspace's entitlements as Settings reads them: feature switches, usage
 * limits and plan.
 */
export type SettingsEntitlements = z.infer<typeof settingsEntitlementsSchema>;

/** Fetch the active workspace's entitlements; `null` when the caller may not read them. */
export async function getSettingsEntitlements(): Promise<SettingsEntitlements | null> {
  try {
    const res = await apiClient.get<unknown>(`${API_BASE_PATH}/billing/entitlements`);
    return settingsEntitlementsSchema.parse(res.data);
  } catch (error) {
    if (isHttpError(error) && (error.status === 403 || error.status === 404)) return null;
    throw error;
  }
}

/** The query key, under the billing domain so a plan change invalidates it too. */
export function settingsEntitlementsKey(organizationId: string | null) {
  return [...billingQueryKeys.org(organizationId), 'entitlements'] as const;
}

/** The active workspace's entitlements (TanStack Query; billing-domain key). */
export function useSettingsEntitlements(enabled = true) {
  const organizationId = useOrganizationStore((s) => s.organizationId);
  return useQuery({
    queryKey: settingsEntitlementsKey(organizationId),
    queryFn: getSettingsEntitlements,
    enabled: enabled && !!organizationId,
    staleTime: 60_000,
  });
}

/** Whether a plan switch is on — `false` while unknown, never "on by default". */
export function hasPlanSwitch(
  entitlements: SettingsEntitlements | null | undefined,
  key: string,
): boolean {
  return entitlements?.features?.feature_switches?.[key] === true;
}
