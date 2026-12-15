import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { api, buildApiPath } from '@/core/http/api.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { fetchAllPages } from '@/shared/api/fetch-all-pages.ts';
import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';

import {
  type AutomationRow,
  automationRowWire,
  automationSuggestionWire,
  type HealthProblem,
  healthProblemWire,
  type OnboardingChecklist,
  onboardingChecklistWire,
  type PauseMode,
  toAutomationRow,
  toHealthProblem,
  toOnboardingChecklist,
  type TriggerType,
} from './automation-contracts.ts';

/*
 * The automations family's reads and status writes over `apiClient` (through the typed
 * `api`). The builder's content writes live in its own island (`$automationId/edit/`).
 */

/** The list's server sort (magnozy-be `AUTOMATION_SORT_FIELDS`) and its order. */
export type AutomationSort = 'created_at' | 'name' | 'last_triggered_at';

/** Cache keys of the automations family. Mutations invalidate `automationKeys.all`. */
export const automationKeys = {
  all: ['automations'] as const,
  list: (accountId: string, sort: AutomationSort) =>
    ['automations', 'list', accountId, sort] as const,
  one: (automationId: string) => ['automations', 'one', automationId] as const,
  problems: (accountId: string) => ['automations', 'problems', accountId] as const,
  followers: (accountId: string) => ['automations', 'followers', accountId] as const,
  suggestions: (accountId: string) => ['automations', 'suggestions', accountId] as const,
  /** The organization's checklist, keyed by the account open (it belongs to one organization). */
  checklist: (accountId: string) => ['automations', 'checklist', accountId] as const,
};

/** magnozy-be's 404 reason for a team-only read on a personal organization. */
const TEAM_ORGANIZATION_REQUIRED = 'team_organization_required';

/**
 * The organization's first steps (`GET /app/onboarding/checklist`), or `null` on a personal
 * organization — the route is team-only and answers 404 `team_organization_required`.
 */
export async function getOnboardingChecklist(): Promise<OnboardingChecklist | null> {
  try {
    const res = await api.get('/app/onboarding/checklist');
    return toOnboardingChecklist(onboardingChecklistWire.parse(res.data));
  } catch (error) {
    if (apiErrorReasonOf(error) === TEAM_ORGANIZATION_REQUIRED) return null;
    throw error;
  }
}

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

const automationWordsWire = z.object({ keywords: z.array(z.string()) });

/**
 * The words a draft listens for (`GET /app/automations/{id}`): the list rows carry none, and
 * magnozy-be accepts a keyword-less draft's go-live, so the list asks before it offers one.
 */
export async function getAutomationKeywords(automationId: string): Promise<string[]> {
  const res = await api.get('/app/automations/{automation_id}', {
    params: { automation_id: automationId },
  });
  return automationWordsWire.parse(res.data).keywords;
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

/** The Instagram part of `GET /app/social/channel-accounts/{id}` the hero reads. */
const accountFollowersWire = z.object({
  instagram: z.object({ followers_count: z.number().nullable() }).nullable(),
});

/**
 * The account's follower count for the hero's sub line (`GET /app/social/channel-accounts/
 * {id}`); `null` when Instagram did not share it.
 */
export async function getAccountFollowers(accountId: string): Promise<number | null> {
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/app/social/channel-accounts/${encodeURIComponent(accountId)}`,
  );
  return accountFollowersWire.parse(res.data).instagram?.followers_count ?? null;
}

/**
 * The ways to start no live automation of the account uses yet (`GET /app/automations/
 * suggestions`, magnozy-be B19), in magnozy-be's trigger order; a type this frontend does not
 * know is dropped.
 */
export async function listAutomationSuggestions(
  accountId: string,
): Promise<TriggerType[]> {
  const path = buildApiPath('/app/automations/suggestions', undefined, {
    channel_account_id: accountId,
  });
  const res = await apiClient.get<unknown>(path);
  return automationSuggestionWire
    .array()
    .parse(res.data)
    .flatMap((row) => (row.trigger_type === null ? [] : [row.trigger_type]));
}
