import {
  automationTotalsQueryKey,
  getAutomationTotals,
} from '@/shared/api/automation-totals-api.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';

/**
 * One account's live automations and all-time runs (`meta.totals` of `GET /app/automations`) —
 * the shell's live stats and Automations badge. `accountId: null` or `enabled: false` (e.g.
 * without `automation:read`) never asks; the numbers then stay unknown (`undefined`).
 */
export function useAutomationTotals(
  accountId: string | null,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useAppQuery({
    queryKey: automationTotalsQueryKey(accountId),
    queryFn: () => getAutomationTotals(accountId ?? ''),
    enabled: enabled && accountId !== null,
    // A number that fails to load is left out; nothing on the page depends on it.
    notifyOnError: false,
  });
}
