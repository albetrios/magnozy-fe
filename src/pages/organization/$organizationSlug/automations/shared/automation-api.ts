import { api, buildApiPath } from '@/core/http/api.ts';
import { fetchAllPages } from '@/shared/api/fetch-all-pages.ts';

import {
  type AutomationRow,
  automationRowWire,
  type ChannelAccount,
  channelAccountWire,
  type HealthProblem,
  healthProblemWire,
  type PauseMode,
  toAutomationRow,
  toChannelAccount,
  toHealthProblem,
} from './automation-contracts.ts';

/*
 * The automations family's reads and status writes over `apiClient` (through the typed
 * `api`). The builder's content writes live in its own island (`$automationId/edit/`).
 */

/** The list's server sort (meepzo-be `AUTOMATION_SORT_FIELDS`) and its order. */
export type AutomationSort = 'created_at' | 'name' | 'last_triggered_at';

/** Cache keys of the automations family. Mutations invalidate `automationKeys.all`. */
export const automationKeys = {
  all: ['automations'] as const,
  list: (accountId: string, sort: AutomationSort) =>
    ['automations', 'list', accountId, sort] as const,
  one: (automationId: string) => ['automations', 'one', automationId] as const,
  problems: (accountId: string) => ['automations', 'problems', accountId] as const,
  accounts: ['automations', 'channel-accounts'] as const,
};

/**
 * Every automation of one account (`GET /app/automations`, all pages). The list renders them
 * all (no pagination, automations.md › Data display) and filters status, health and search on
 * the client so the status counts stay exact.
 */
export async function listAutomations(
  accountId: string,
  sort: AutomationSort,
): Promise<AutomationRow[]> {
  const path = buildApiPath('/app/automations', undefined, {
    channel_account_id: accountId,
    sort,
    order: sort === 'name' ? 'asc' : 'desc',
  });
  const rows = await fetchAllPages(path, automationRowWire, 'automations');
  return rows.map(toAutomationRow);
}

/** The account's open problems (`GET /app/health/problems?state=open`). */
export async function listHealthProblems(accountId: string): Promise<HealthProblem[]> {
  const path = buildApiPath('/app/health/problems', undefined, {
    channel_account_id: accountId,
    state: 'open',
  });
  const rows = await fetchAllPages(path, healthProblemWire, 'health problems');
  return rows.map(toHealthProblem).filter((row) => row !== null);
}

/** The workspace's Instagram accounts (`GET /app/social/channel-accounts`). */
export async function listChannelAccounts(): Promise<ChannelAccount[]> {
  const res = await api.get('/app/social/channel-accounts', {
    query: { channel: 'instagram' },
  });
  const rows = Array.isArray(res.data) ? res.data : [];
  return rows.flatMap((row) => {
    const parsed = channelAccountWire.safeParse(row);
    return parsed.success ? [toChannelAccount(parsed.data)] : [];
  });
}

/** `POST /app/automations/{id}/go-live` — also resumes a paused one. */
export async function goLiveAutomation(automationId: string): Promise<void> {
  await api.post('/app/automations/{automation_id}/go-live', {
    params: { automation_id: automationId },
    body: {},
  });
}

/** `POST /app/automations/{id}/pause` — `keep` lets waiting follow-ups go, `cancel` stops them. */
export async function pauseAutomation(
  automationId: string,
  mode: PauseMode,
): Promise<void> {
  await api.post('/app/automations/{automation_id}/pause', {
    params: { automation_id: automationId },
    body: { mode },
  });
}

/** `DELETE /app/automations/{id}` — restorable with {@link restoreAutomation}. */
export async function deleteAutomation(automationId: string): Promise<void> {
  await api.delete('/app/automations/{automation_id}', {
    params: { automation_id: automationId },
  });
}

/** `POST /app/automations/{id}/restore` — the Undo of a delete. */
export async function restoreAutomation(
  automationId: string,
  idempotencyKey: string,
): Promise<void> {
  await api.post('/app/automations/{automation_id}/restore', {
    params: { automation_id: automationId },
    body: {},
    idempotencyKey,
  });
}

/** `POST /app/automations/{id}/duplicate` — answers the copy's id (a draft named "… (copy)"). */
export async function duplicateAutomation(
  automationId: string,
  idempotencyKey: string,
): Promise<string> {
  const res = await api.post('/app/automations/{automation_id}/duplicate', {
    params: { automation_id: automationId },
    body: {},
    idempotencyKey,
  });
  const id = (res.data as { id?: unknown } | undefined)?.id;
  if (typeof id !== 'string') throw new Error('duplicate: no id in the answer');
  return id;
}

/** `POST /app/automations/{id}/failed-messages/retry` — the problems strip's "Retry failed". */
export async function retryFailedMessages(
  automationId: string,
  idempotencyKey: string,
): Promise<void> {
  await api.post('/app/automations/{automation_id}/failed-messages/retry', {
    params: { automation_id: automationId },
    body: {},
    idempotencyKey,
  });
}
