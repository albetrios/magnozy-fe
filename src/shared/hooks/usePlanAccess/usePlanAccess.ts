import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { parsePlanAccess, type PlanAccess } from '@/shared/tenancy/plan-access.ts';

/**
 * The active organization's plan access (`active_organization.plan_access` on `GET /auth/me/context`):
 * `active`, `grace` (records turn read-only at `graceEndsAt`) or `read_only` (magnozy-be refuses
 * every organization write with `403 organization_read_only`).
 *
 * @remarks
 * Read from the one me/context query — server state, never mirrored into a store — and parsed
 * here with {@link parsePlanAccess}, so the schema ships with the organization shell, not first paint.
 * Anything not yet known reads as `active`: while me/context loads, outside an organization, or from a
 * backend that does not send the field. It drives advice only (the shell's notice); the API is
 * the boundary that refuses the write.
 */
export function usePlanAccess(): PlanAccess {
  const { data } = useMeContext();
  return parsePlanAccess(data?.activeOrganization?.planAccessWire);
}
