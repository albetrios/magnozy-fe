import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

/**
 * `meta.totals` of `GET /app/automations` (magnozy-be automation.types.ts `AutomationPageOutput`,
 * AU10): the account's live automations and all-time runs started, whatever the page's filters.
 */
const automationTotalsMetaSchema = z.object({
  totals: z.object({ live_count: z.number(), runs_started: z.number() }),
});

/** One account's automation totals, as the shell's live stats and Automations badge read them. */
export interface AutomationTotals {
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

/** One account's totals: the smallest page of its automations, read for its `meta.totals`. */
export async function getAutomationTotals(accountId: string): Promise<AutomationTotals> {
  const query = new URLSearchParams({ channel_account_id: accountId, limit: '1' });
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/app/automations?${query.toString()}`,
  );
  const { totals } = automationTotalsMetaSchema.parse(res.meta);
  return { liveCount: totals.live_count, runsStarted: totals.runs_started };
}
