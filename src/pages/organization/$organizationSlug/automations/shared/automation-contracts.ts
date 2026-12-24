import { z } from 'zod';

import type { ApiData } from '@/core/http/api.ts';
import { wireSchema } from '@/core/http/wire-schema.ts';
import { isoDateString } from '@/core/types/wire.ts';

import { TRIGGER_TYPES, type TriggerType } from './trigger-types.ts';

/*
 * The automations family's wire shapes (magnozy-be `app/automation`, `app/health-problem`,
 * `app/channel-account`), read by the list (`automations/`), the picker (`create/`) and the
 * builder (`$automationId/edit/`). Each schema is checked against the OpenAPI types at compile
 * time (`wireSchema`); the parse is where presence is enforced.
 */

// Its own module so routeTree's `validateSearch` (automations.search.ts) can read the list
// without bringing this file's schemas into the entry chunk.
export { TRIGGER_TYPES, type TriggerType } from './trigger-types.ts';

/** An automation's stored status (magnozy-be `AUTOMATION_STATUSES`). */
export const AUTOMATION_STATUSES = ['draft', 'live', 'paused'] as const;
type AutomationStatus = (typeof AUTOMATION_STATUSES)[number];

/** Which posts an automation answers (magnozy-be `AUTOMATION_TARGET_SCOPES`). */
export const AUTOMATION_TARGET_SCOPES = [
  'any',
  'specific',
  'next',
  'between',
  'from_post',
  'any_live',
  'next_live',
] as const;
type AutomationTargetScope = (typeof AUTOMATION_TARGET_SCOPES)[number];

/** A live automation's health (magnozy-be `AUTOMATION_HEALTH_STATUSES`). */
export const HEALTH_STATUSES = ['healthy', 'degraded', 'stopped'] as const;
type HealthStatus = (typeof HEALTH_STATUSES)[number];

/** How a pause treats the messages already waiting (`POST …/pause`). */
export type PauseMode = 'keep' | 'cancel';

type ApiAutomationRow = NonNullable<ApiData<'/app/automations', 'get'>>[number];

/** One row of `GET /app/automations`. */
export const automationRowWire = wireSchema<ApiAutomationRow>()(
  z.object({
    id: z.string(),
    channel_account_id: z.string(),
    name: z.string(),
    status: z.enum(AUTOMATION_STATUSES),
    trigger_type: z.enum(TRIGGER_TYPES),
    keyword_match: z.enum(['contains', 'exact', 'similar', 'any']),
    active_starts_at: isoDateString.nullable(),
    active_ends_at: isoDateString.nullable(),
    window_state: z.enum(['upcoming', 'active', 'ended']).nullable(),
    stopped_reason: z.string().nullable(),
    health: z.object({
      status: z.enum(HEALTH_STATUSES).nullable(),
      reason: z.string().nullable(),
      since: isoDateString.nullable(),
    }),
    runs_started: z.number(),
    tapped_percent: z.number().nullable(),
    last_triggered_at: isoDateString.nullable(),
    // The two list-only totals (magnozy-be B9).
    followers_count: z.number(),
    messages_count: z.number(),
    // What the row says (magnozy-be 5-D1, D15): keywords as saved, the first message's text
    // and first button, and how many messages the list holds (the hello counted).
    summary: z.object({
      keywords: z.array(z.string()),
      first_message: z.string().nullable(),
      first_button_title: z.string().nullable(),
      message_count: z.number(),
      // Whether the follow step is on (magnozy-be fix-lane-thirteen-edge-cases, AU-S3); optional
      // until that release is live everywhere — absent, 0 followers reads as before.
      has_follow_step: z.boolean().optional(),
    }),
    // The post or reel it listens to (magnozy-be fix-design-ditto BR1); optional until that
    // release is live everywhere.
    target_instagram_media_id: z.string().nullable().optional(),
    // Which posts it answers (magnozy-be fix-partly-fixed-bugs AL1, bug 20); optional until that
    // release is live everywhere — absent, the row says what it said before.
    target_scope: z.enum(AUTOMATION_TARGET_SCOPES).optional(),
    target_starts_at: isoDateString.nullable().optional(),
    target_ends_at: isoDateString.nullable().optional(),
    updated_at: isoDateString,
    created_at: isoDateString,
  }),
);

/** An automation as the list shows it. */
export interface AutomationRow {
  id: string;
  name: string;
  status: AutomationStatus;
  triggerType: TriggerType;
  answersAnything: boolean;
  /** `null` unless live (magnozy-be reads health for live automations only). */
  health: HealthStatus | null;
  stoppedReason: string | null;
  hasWindow: boolean;
  /** When its dates start ("Only between dates"); `null` or absent: no start. */
  windowStartsAt?: string | null;
  /** When its dates end; `null` or absent: no end. */
  windowEndsAt?: string | null;
  runsStarted: number;
  tappedPercent: number | null;
  /** Followers its follow step gained (not following → following), all time. */
  followersCount: number;
  /** Whether it asks people to follow; absent when the server does not send it yet. */
  hasFollowStep?: boolean;
  /** Direct messages it sent, all time (public replies and follow checks excluded). */
  messagesCount: number;
  /** The keywords as saved; `[]` for a way to start without keywords. */
  keywords: string[];
  /** The first message's text; `null` when it has none. */
  firstMessage: string | null;
  /** That message's first button title; `null` when it has none. */
  firstButtonTitle: string | null;
  /** The messages in its list, the hello counted; `0` for a draft without any. */
  messageCount: number;
  /** The post or reel it listens to, for the row's picture; `null` when it is any post. */
  postId: string | null;
  /**
   * Which posts it answers (bug 20): any, one post (`specific`), the next post, a date range
   * (`between`) and the rest; absent when the server does not send it yet.
   */
  targetScope?: AutomationTargetScope;
  /** A date range's start (`between`); `null` otherwise. */
  targetStartsAt?: string | null;
  /** A date range's end (`between`); `null` otherwise. */
  targetEndsAt?: string | null;
  lastTriggeredAt: string | null;
  updatedAt: string;
  createdAt: string;
}

/** Maps an automation list row from the wire shape to the row the list renders. */
export function toAutomationRow(row: z.output<typeof automationRowWire>): AutomationRow {
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    triggerType: row.trigger_type,
    answersAnything: row.keyword_match === 'any',
    health: row.health.status,
    stoppedReason: row.stopped_reason,
    hasWindow: row.active_starts_at !== null || row.active_ends_at !== null,
    windowStartsAt: row.active_starts_at,
    windowEndsAt: row.active_ends_at,
    runsStarted: row.runs_started,
    tappedPercent: row.tapped_percent,
    followersCount: row.followers_count,
    ...(row.summary.has_follow_step === undefined
      ? {}
      : { hasFollowStep: row.summary.has_follow_step }),
    messagesCount: row.messages_count,
    keywords: row.summary.keywords,
    firstMessage: row.summary.first_message,
    firstButtonTitle: row.summary.first_button_title,
    messageCount: row.summary.message_count,
    postId: row.target_instagram_media_id ?? null,
    ...(row.target_scope === undefined
      ? {}
      : {
          targetScope: row.target_scope,
          targetStartsAt: row.target_starts_at ?? null,
          targetEndsAt: row.target_ends_at ?? null,
        }),
    lastTriggeredAt: row.last_triggered_at,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
  };
}

/**
 * One row of `GET /app/automations/suggestions` (magnozy-be B19, 12-D5): a way to start with no
 * live automation on the account. Plain Zod until `openapi-types.d.ts` carries the route; an
 * unknown trigger type reads `null` (magnozy-be may add one before this frontend does).
 */
export const automationSuggestionWire = z.object({
  trigger_type: z.enum(TRIGGER_TYPES).nullable().catch(null),
  reason: z.string(),
});

/** Why magnozy-be stops an automation by itself (`AUTOMATION_STOPPED_REASONS`). */
const STOPPED_REASONS = ['bad_text', 'post_deleted'] as const;

/** Pure: an automatic stop's reason the page has words for, else `other`. */
export function stoppedReasonOf(
  reason: string,
): (typeof STOPPED_REASONS)[number] | 'other' {
  return STOPPED_REASONS.find((known) => known === reason) ?? 'other';
}

/** Why a live automation answers nobody though nothing is wrong with it (AU-L2, AU-S1). */
const HELD_BACK_STATUSES = ['accountPaused', 'datesEnded', 'notStarted'] as const;
type HeldBackStatus = (typeof HELD_BACK_STATUSES)[number];

/**
 * The status an automation shows: the stored one, or — for a live one — why it does not answer:
 * `stopped` (its health), or held back by the paused account or its own dates.
 */
export type DisplayStatus = AutomationStatus | 'stopped' | HeldBackStatus;

/** Pure: whether a status is a live automation held back by the account's pause or its dates. */
export function isHeldBack(status: DisplayStatus): status is HeldBackStatus {
  return (HELD_BACK_STATUSES as readonly DisplayStatus[]).includes(status);
}

/** What decides besides the automation itself: its account's pause, and the time. */
export interface AnsweringContext {
  accountPaused: boolean;
  /** Now, in milliseconds — dates end while the page is open. */
  now: number;
}

/**
 * Pure: the one rule for "is it really answering" (AU-L2, AU-S1), read by the row, the status
 * counts and filter, the page's top line and the builder. Only `live` answers. A live automation
 * that errors stopped (its health), or magnozy-be itself (`stopped_reason`, its health may still
 * read healthy), is Stopped; else a paused account comes before its dates, since
 * resuming is what the owner does first. A window holds from its start up to, not at, its end,
 * as magnozy-be matches it (`automationWindowStateAt`).
 */
export function displayStatusOf(
  row: Pick<
    AutomationRow,
    'status' | 'health' | 'stoppedReason' | 'windowStartsAt' | 'windowEndsAt'
  >,
  { accountPaused, now }: AnsweringContext,
): DisplayStatus {
  if (row.status !== 'live') return row.status;
  if (row.health === 'stopped' || row.stoppedReason) return 'stopped';
  if (accountPaused) return 'accountPaused';
  if (row.windowEndsAt && new Date(row.windowEndsAt).getTime() <= now)
    return 'datesEnded';
  if (row.windowStartsAt && new Date(row.windowStartsAt).getTime() > now)
    return 'notStarted';
  return 'live';
}

type ApiHealthProblem = NonNullable<ApiData<'/app/health/problems', 'get'>>[number];

/** One open problem of `GET /app/health/problems`. */
export const healthProblemWire = wireSchema<ApiHealthProblem>()(
  z.object({
    id: z.string(),
    kind: z.string(),
    subject: z.enum(['automation', 'instagram_account', 'channel_connection']),
    automation: z.object({ id: z.string(), name: z.string() }).nullable(),
    channel_account_id: z.string().nullable(),
    channel_connection_id: z.string().nullable(),
    detail: z.record(z.string(), z.unknown()).optional(),
    is_open: z.boolean(),
  }),
);

/** The problem kinds the list knows how to word and fix (magnozy-be `HEALTH_PROBLEM_KIND_SUBJECTS`). */
const KNOWN_PROBLEM_KINDS = [
  'token_expiring',
  'token_expired',
  'permission_missing',
  'insights_refused',
  'webhooks_silent',
  'account_disconnected',
  'conversation_routing',
  'delivery_failing',
  'delivery_stopped',
  'post_unavailable',
] as const;
/**
 * A problem kind the automations page knows how to show: magnozy-be's, and `text_refused`, which
 * the page makes itself from an automation's own stop ({@link withTextRefusals}).
 */
export type ProblemKind = (typeof KNOWN_PROBLEM_KINDS)[number] | 'text_refused';

/** A delivery problem's `detail.reasons`; an episode opened before magnozy-be sent them has none. */
const problemReasonsWire = z
  .array(z.object({ reason: z.string(), count: z.number() }))
  .catch([]);

/** An open problem as the problems strip shows it. */
export interface HealthProblem {
  id: string;
  kind: ProblemKind;
  automation: { id: string; name: string } | null;
  channelConnectionId: string | null;
  /** Why messages did not go out, most frequent first (`detail.reasons`, contract C1); `[]` for none. */
  reasons: { reason: string; count: number }[];
}

/**
 * Maps a health problem from the wire shape to the one the problems strip shows; `null`
 * for an unknown kind or a closed problem.
 */
export function toHealthProblem(
  row: z.output<typeof healthProblemWire>,
): HealthProblem | null {
  const kind = KNOWN_PROBLEM_KINDS.find((known) => known === row.kind);
  if (!(kind && row.is_open)) return null;
  return {
    id: row.id,
    kind,
    automation: row.automation,
    channelConnectionId: row.channel_connection_id,
    reasons: problemReasonsWire.parse(row.detail?.reasons),
  };
}

/**
 * Pure: the problems with one `text_refused` first for each live automation Instagram's refusals
 * stopped (#25). Its delivery problems go: "Retry failed" cannot help a text Instagram refuses.
 */
export function withTextRefusals(
  problems: readonly HealthProblem[],
  automations: readonly Pick<AutomationRow, 'id' | 'name' | 'status' | 'stoppedReason'>[],
): HealthProblem[] {
  const refused = automations.filter(
    (automation) =>
      automation.status === 'live' && automation.stoppedReason === 'bad_text',
  );
  const isAnswered = (problem: HealthProblem) =>
    (problem.kind === 'delivery_failing' || problem.kind === 'delivery_stopped') &&
    refused.some((automation) => automation.id === problem.automation?.id);
  return [
    ...refused.map(({ id, name }): HealthProblem => ({
      id: `text-refused-${id}`,
      kind: 'text_refused',
      automation: { id, name },
      channelConnectionId: null,
      reasons: [],
    })),
    ...problems.filter((problem) => !isAnswered(problem)),
  ];
}

type ApiOnboardingChecklist = NonNullable<ApiData<'/app/onboarding/checklist', 'get'>>;

/** `GET /app/onboarding/checklist`: whether the organization has done each first step. */
export const onboardingChecklistWire = wireSchema<ApiOnboardingChecklist>()(
  z.object({
    account_connected: z.boolean(),
    first_automation_live: z.boolean(),
    first_inbox_reply: z.boolean(),
    first_broadcast_sent: z.boolean(),
  }),
);

/** The organization's first steps, as the getting-started card reads them. */
export interface OnboardingChecklist {
  accountConnected: boolean;
  /** An automation (deleted or not) has ever gone live. */
  firstAutomationLive: boolean;
  /** A team member has replied in the Inbox. */
  firstInboxReply: boolean;
  /** A broadcast has reached sending. */
  firstBroadcastSent: boolean;
}

/** Maps the checklist from the wire shape. */
export function toOnboardingChecklist(
  row: z.output<typeof onboardingChecklistWire>,
): OnboardingChecklist {
  return {
    accountConnected: row.account_connected,
    firstAutomationLive: row.first_automation_live,
    firstInboxReply: row.first_inbox_reply,
    firstBroadcastSent: row.first_broadcast_sent,
  };
}

/**
 * The ways to start whose past comments magnozy-be can read again (`POST …/backfills`):
 * a post's comments and an ad's comments — never a Live's (`live_comment`).
 */
export const BACKFILL_TRIGGER_TYPES = [
  'comment',
  'ad_comment',
] as const satisfies readonly TriggerType[];

/** A past-comments read's state (magnozy-be `AUTOMATION_BACKFILL_STATUSES`). */
const BACKFILL_STATUSES = ['queued', 'reading', 'done', 'failed'] as const;

type ApiAutomationBackfill = NonNullable<
  ApiData<'/app/automations/{automation_id}/backfills', 'post'>
>;

/** One past-comments read (`POST /app/automations/{id}/backfills`, the automation's `open_backfill`). */
export const automationBackfillWire = wireSchema<ApiAutomationBackfill>()(
  z.object({
    id: z.string(),
    days: z.number(),
    status: z.enum(BACKFILL_STATUSES),
    posts_read: z.number(),
    found: z.number(),
    matched: z.number(),
    queued_count: z.number(),
    fail_reason: z.enum(['meta_error', 'plan_feature_off']).nullable(),
    requested_by_user_id: z.string().nullable(),
    started_at: isoDateString.nullable(),
    done_at: isoDateString.nullable(),
    created_at: isoDateString,
  }),
);

/** A past-comments read as the list uses it. */
export interface AutomationBackfill {
  id: string;
  days: number;
  status: (typeof BACKFILL_STATUSES)[number];
  /** Posts read, comments found, comments that matched, and opening DMs queued. */
  postsRead: number;
  found: number;
  matched: number;
  queuedCount: number;
  failReason: 'meta_error' | 'plan_feature_off' | null;
  /** `true` for the read magnozy-be queues itself on go-live (no user asked for it). */
  automatic: boolean;
  startedAt: string | null;
  doneAt: string | null;
  createdAt: string;
}

/** Maps a past-comments read from the wire shape. */
export function toAutomationBackfill(
  row: z.output<typeof automationBackfillWire>,
): AutomationBackfill {
  return {
    id: row.id,
    days: row.days,
    status: row.status,
    postsRead: row.posts_read,
    found: row.found,
    matched: row.matched,
    queuedCount: row.queued_count,
    failReason: row.fail_reason,
    automatic: row.requested_by_user_id === null,
    startedAt: row.started_at,
    doneAt: row.done_at,
    createdAt: row.created_at,
  };
}

type ApiAutomation = NonNullable<ApiData<'/app/automations/{automation_id}', 'get'>>;

/**
 * The automation's open past-comments read (`GET /app/automations/{id}` › `open_backfill`): the
 * list rows do not carry it. Optional until that field is live everywhere.
 */
export const automationOpenBackfillWire = wireSchema<ApiAutomation>()(
  z.object({ open_backfill: automationBackfillWire.nullable().optional() }),
);
