import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { api, buildApiPath } from '@/core/http/api.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { fetchAllPages } from '@/shared/api/fetch-all-pages.ts';
import { type CheckedPromises, holdsLink } from '@/shared/app/starter-message.ts';
import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';

import {
  type AutomationBackfill,
  automationBackfillWire,
  automationOpenBackfillWire,
  type AutomationRow,
  automationRowWire,
  automationSuggestionWire,
  type HealthProblem,
  healthProblemWire,
  type OnboardingChecklist,
  onboardingChecklistWire,
  type PauseMode,
  toAutomationBackfill,
  toAutomationRow,
  toHealthProblem,
  toOnboardingChecklist,
  type TriggerType,
} from './automation-contracts.ts';
import { automationWarningsOf } from './automation-warnings.ts';
import type { PlanPartSwitches } from './plan-locks.ts';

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
  problems: (accountId: string, connectionId: string | null) =>
    ['automations', 'problems', accountId, connectionId] as const,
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

/**
 * The account's open problems and, given its connection, its Meta business's too
 * (`GET /app/health/problems?state=open`). A business problem (login ending or ended, a
 * permission missing) carries no account id, so the read is unfiltered and kept here: the
 * account's own rows, plus the rows with no account on `connectionId` (bug 11).
 */
export async function listHealthProblems({
  accountId,
  connectionId,
}: {
  accountId: string;
  connectionId: string | null;
}): Promise<HealthProblem[]> {
  const path = buildApiPath('/app/health/problems', undefined, { state: 'open' });
  const rows = await fetchAllPages(path, healthProblemWire, 'health problems');
  return rows
    .filter(
      (row) =>
        row.channel_account_id === accountId ||
        (row.channel_account_id === null &&
          connectionId !== null &&
          row.channel_connection_id === connectionId),
    )
    .map(toHealthProblem)
    .filter((row) => row !== null);
}

/** The parts of an automation's detail {@link getAutomationContent} reads. */
const automationContentWire = z.object({
  stopped_reason: z.string().nullish(),
  keywords: z.array(z.string()),
  is_public_reply_enabled: z.boolean().nullish(),
  is_reply_like_person_enabled: z.boolean().nullish(),
  // The API types `steps` as an empty record: read loosely, so a shape this check does not know
  // never hides the words.
  steps: z
    .object({
      hello: z
        .object({
          on: z.boolean().optional(),
          versions: z
            .array(
              z.object({
                text: z.string().nullish(),
                buttons: z
                  .array(z.object({ title: z.string().nullish(), action: z.string() }))
                  .nullish(),
              }),
            )
            .nullish(),
        })
        .nullish(),
      follow: z
        .object({
          on: z.boolean().optional(),
          versions: z.array(z.object({ text: z.string().nullish() })).nullish(),
        })
        .nullish(),
      messages: z
        .array(
          z.looseObject({
            kind: z.string(),
            text: z.string().nullish(),
            buttons: z.array(z.unknown()).nullish(),
          }),
        )
        .nullish(),
      email: z.object({ on: z.boolean().optional() }).nullish(),
      phone: z.object({ on: z.boolean().optional() }).nullish(),
    })
    .catch({}),
});

/** What the list checks before it offers a go-live: the words, what is sent (first versions, as the builder shows) and the parts a plan can lock. */
export interface AutomationContent extends CheckedPromises, PlanPartSwitches {
  keywords: string[];
  /** Why it stopped by itself; `null` once an edit cleared it, or when it never did. */
  stoppedReason: string | null;
}

/** Pure: the switches of the parts a plan can lock, off when the detail does not say. */
function planPartSwitchesOf(
  wire: z.infer<typeof automationContentWire>,
): PlanPartSwitches {
  return {
    publicReplyOn: wire.is_public_reply_enabled === true,
    humanOn: wire.is_reply_like_person_enabled === true,
    emailOn: wire.steps.email?.on === true,
    phoneOn: wire.steps.phone?.on === true,
  };
}

/**
 * What an automation listens for and sends (`GET /app/automations/{id}`). magnozy-be accepts a
 * go-live without words, or with a starter message whose button is missing, and a list row shows
 * only the first text sent (the hello's when it is on), so the list asks before it offers one.
 */
export async function getAutomationContent(
  automationId: string,
): Promise<AutomationContent> {
  const res = await api.get('/app/automations/{automation_id}', {
    params: { automation_id: automationId },
  });
  const wire = automationContentWire.parse(res.data);
  const { keywords, steps, stopped_reason } = wire;
  const hello = steps.hello?.versions?.[0];
  return {
    keywords,
    stoppedReason: stopped_reason ?? null,
    ...planPartSwitchesOf(wire),
    helloOn: steps.hello?.on === true,
    helloText: hello?.text ?? '',
    helloButtons: (hello?.buttons ?? []).map(({ title, action }) => ({
      title: title ?? '',
      action: action === 'link' ? 'link' : 'next',
    })),
    followOn: steps.follow?.on === true,
    followText: steps.follow?.versions?.[0]?.text ?? '',
    messages: (steps.messages ?? []).map((message) => {
      const text = message.kind === 'text' ? (message.text ?? null) : null;
      // Only a text message takes a link button, as in the builder; another kind (cards) may hold a link.
      const hasButtons = (message.buttons ?? []).length > 0;
      return { text, hasLink: hasButtons || (text === null && holdsLink(message)) };
    }),
  };
}

/**
 * `POST /app/automations/{id}/go-live` — also resumes a paused one. Answers what magnozy-be warns
 * about (`meta.warnings`, AU-T1), such as another live automation using the same word.
 */
export async function goLiveAutomation(automationId: string): Promise<string[]> {
  const res = await api.post('/app/automations/{automation_id}/go-live', {
    params: { automation_id: automationId },
    body: {},
  });
  return automationWarningsOf(res.meta);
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

/**
 * `POST /app/automations/{id}/restore` — the Undo of a delete. Answers what magnozy-be warns about
 * (`meta.warnings`, AU-T1): its link name went to another automation meanwhile.
 */
export async function restoreAutomation(
  automationId: string,
  idempotencyKey: string,
): Promise<string[]> {
  const res = await api.post('/app/automations/{automation_id}/restore', {
    params: { automation_id: automationId },
    body: {},
    idempotencyKey,
  });
  return automationWarningsOf(res.meta);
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

/**
 * `POST /app/automations/{id}/backfills` — "Answer missed comments": magnozy-be reads the last
 * `days` (1–7) of comments on the automation's posts again and sends the opening DM to each
 * matching commenter it has not answered yet (once per person).
 */
export async function startAutomationBackfill(
  automationId: string,
  days: number,
  idempotencyKey: string,
): Promise<AutomationBackfill> {
  const res = await api.post('/app/automations/{automation_id}/backfills', {
    params: { automation_id: automationId },
    body: { days },
    idempotencyKey,
  });
  return toAutomationBackfill(automationBackfillWire.parse(res.data));
}

/**
 * The automation's queued or reading past-comments read (`GET /app/automations/{id}` ›
 * `open_backfill`), or `null` — the list rows do not carry it, so the row asks before it offers one.
 */
export async function getOpenAutomationBackfill(
  automationId: string,
): Promise<AutomationBackfill | null> {
  const res = await api.get('/app/automations/{automation_id}', {
    params: { automation_id: automationId },
  });
  const open = automationOpenBackfillWire.parse(res.data).open_backfill;
  return open ? toAutomationBackfill(open) : null;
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
