import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

/** The live totals of `GET /app/automations`' `meta.totals`, whoever reads them. */
export const liveTotalsSchema = z.object({
  live_count: z.number(),
  // The live ones whose dates hold now (magnozy-be fix-lane-thirteen-edge-cases, AU-L2);
  // optional until that release is live everywhere — absent, every live one counts.
  answering_count: z.number().optional(),
});

/**
 * Pure: the number shown as "live" — the automations that answer now, one outside its dates left
 * out (AU-L2). The account's pause is not in it: who shows the number leaves it out then.
 */
export function shownLiveCount(totals: z.infer<typeof liveTotalsSchema>): number {
  return totals.answering_count ?? totals.live_count;
}

/**
 * `meta.totals` of `GET /app/automations` (magnozy-be automation.types.ts `AutomationPageOutput`,
 * AU10): the account's live automations and all-time runs started, whatever the page's filters.
 */
const automationTotalsMetaSchema = z.object({
  totals: z.object({ ...liveTotalsSchema.shape, runs_started: z.number() }),
});

/** One account's automation totals, as the shell's live stats and Automations badge read them. */
export interface AutomationTotals {
  /** The live automations that answer now: one outside its dates is left out (AU-L2). */
  liveCount: number;
  runsStarted: number;
}

/**
 * The totals' cache key — inside the automations family's `['automations']` prefix, so every
 * automation write (which invalidates that family) refreshes the shell's numbers too.
 */
export function automationTotalsQueryKey(accountId: string | null) {
  return ['automations', 'totals', accountId] as const;
}

function toAutomationTotals({
  totals,
}: z.infer<typeof automationTotalsMetaSchema>): AutomationTotals {
  return { liveCount: shownLiveCount(totals), runsStarted: totals.runs_started };
}

/** Pure: the totals a page of an account's automations carries in its `meta`, if it does. */
export function automationTotalsOf(meta: unknown): AutomationTotals | null {
  const parsed = automationTotalsMetaSchema.safeParse(meta);
  return parsed.success ? toAutomationTotals(parsed.data) : null;
}

/** One account's totals: the smallest page of its automations, read for its `meta.totals`. */
export async function getAutomationTotals(accountId: string): Promise<AutomationTotals> {
  const query = new URLSearchParams({ channel_account_id: accountId, limit: '1' });
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/app/automations?${query.toString()}`,
  );
  return toAutomationTotals(automationTotalsMetaSchema.parse(res.meta));
}
