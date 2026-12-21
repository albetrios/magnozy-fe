import { z } from 'zod';

import { publicId } from '@/core/types/wire.ts';
import { organizationWire } from '@/shared/tenancy/me-context.ts';

/*
 * One row of `GET /users/me/organizations` as the workspace cards read it — the
 * fields the shared summary (`shared/tenancy/me-context.ts` → `organizationWire`)
 * drops: the logo colour, the caller's role and the live automations count
 * (D44) — plus the team's status, for the "Paused" tag (#77). Lenient where the
 * card can do without: a missing colour reads slate, a missing count zero, a
 * missing or unknown status active.
 */
const LOGO_COLORS = ['sky', 'lavender', 'sage', 'peach', 'slate'] as const;

/**
 * Zod schema for one workspace row in the workspaces list; unknown colours, roles and
 * counts fall back instead of failing the parse.
 */
export const workspaceCardWire = z.object({
  id: publicId('org'),
  name: z.string(),
  slug: z.string().nullable(),
  logo_color: z.enum(LOGO_COLORS).catch('slate'),
  role: z.object({ name: z.string() }).nullable().catch(null),
  live_automations_count: z.number().int().nonnegative().catch(0),
  status: organizationWire.shape.status.catch('ACTIVE'),
});

/** One of the workspace logo colours. */
export type LogoColor = (typeof LOGO_COLORS)[number];

/** One workspace row. Rows without a slug (a personal workspace) are not listed. */
export interface WorkspaceCard {
  id: string;
  name: string;
  slug: string;
  logoColor: LogoColor;
  /** The caller's main role in it; `null` when magnozy-be sends none. */
  roleName: string | null;
  liveAutomations: number;
  /**
   * The team is paused: SUSPENDED or ARCHIVED, which magnozy-be closes alike
   * (`toOrganizationStatus`).
   */
  paused: boolean;
}
