import { z } from 'zod';

import type { ApiData } from '@/core/http/api.ts';
import { wireSchema } from '@/core/http/wire-schema.ts';
import { isoDateString } from '@/core/types/wire.ts';

/*
 * The automations family's wire shapes (meepzo-be `app/automation`, `app/health-problem`,
 * `app/channel-account`), read by the list (`automations/`), the picker (`create/`) and the
 * builder (`$automationId/edit/`). Each schema is checked against the OpenAPI types at compile
 * time (`wireSchema`); the parse is where presence is enforced.
 */

/** The 16 ways to start (meepzo-be `AUTOMATION_TRIGGER_TYPES`). */
export const TRIGGER_TYPES = [
  'comment',
  'live_comment',
  'story_reply',
  'story_mention',
  'story_repost',
  'mention',
  'dm_keyword',
  'first_message',
  'shared_post',
  'starter_question',
  'ref_link',
  'default_reply',
  'ad_comment',
  'ad_message',
  'tag_added',
  'tag_removed',
] as const;
export type TriggerType = (typeof TRIGGER_TYPES)[number];

/** An automation's stored status (meepzo-be `AUTOMATION_STATUSES`). */
export const AUTOMATION_STATUSES = ['draft', 'live', 'paused'] as const;
export type AutomationStatus = (typeof AUTOMATION_STATUSES)[number];

/** A live automation's health (meepzo-be `AUTOMATION_HEALTH_STATUSES`). */
export const HEALTH_STATUSES = ['healthy', 'degraded', 'stopped'] as const;
export type HealthStatus = (typeof HEALTH_STATUSES)[number];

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
  /** `null` unless live (meepzo-be reads health for live automations only). */
  health: HealthStatus | null;
  stoppedReason: string | null;
  hasWindow: boolean;
  runsStarted: number;
  tappedPercent: number | null;
  lastTriggeredAt: string | null;
  updatedAt: string;
  createdAt: string;
}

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
    runsStarted: row.runs_started,
    tappedPercent: row.tapped_percent,
    lastTriggeredAt: row.last_triggered_at,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
  };
}

/**
 * What the list's status control filters by: the stored status, or "stopped" — a live
 * automation whose health is `stopped` (the design's Stopped pill).
 */
export type DisplayStatus = AutomationStatus | 'stopped';

/** The status a row shows: Stopped wins over Live (the design's pill order). */
export function displayStatusOf(
  row: Pick<AutomationRow, 'status' | 'health'>,
): DisplayStatus {
  return row.status === 'live' && row.health === 'stopped' ? 'stopped' : row.status;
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
    is_open: z.boolean(),
  }),
);

/** The problem kinds the list knows how to word and fix (meepzo-be `HEALTH_PROBLEM_KIND_SUBJECTS`). */
export const KNOWN_PROBLEM_KINDS = [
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
export type ProblemKind = (typeof KNOWN_PROBLEM_KINDS)[number];

/** An open problem as the problems strip shows it. */
export interface HealthProblem {
  id: string;
  kind: ProblemKind;
  automation: { id: string; name: string } | null;
  channelConnectionId: string | null;
}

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
  };
}

type ApiChannelAccount = NonNullable<
  ApiData<'/app/social/channel-accounts', 'get'>
>[number];

/** One connected account of `GET /app/social/channel-accounts`. */
export const channelAccountWire = wireSchema<ApiChannelAccount>()(
  z.object({
    id: z.string(),
    display_name: z.string(),
    connection_status: z.enum(['connected', 'error', 'revoked']),
    channel_connection_id: z.string(),
    profile_picture_url: z.string().nullable(),
  }),
);

/** A connected Instagram account, as the automations family uses it. */
export interface ChannelAccount {
  id: string;
  /** The account's name on Instagram (the handle the screens show). */
  handle: string;
  status: 'connected' | 'error' | 'revoked';
  connectionId: string;
}

export function toChannelAccount(
  row: z.output<typeof channelAccountWire>,
): ChannelAccount {
  return {
    id: row.id,
    handle: row.display_name,
    status: row.connection_status,
    connectionId: row.channel_connection_id,
  };
}
