import type { TFunction } from 'i18next';

import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';

import { INBOX_KEYS } from '../inbox.constants.ts';

/**
 * What a failed team reply's `failure_reason` means for the member — the inbox's one map of
 * magnozy-be's send reasons (its send result groups, `INSTAGRAM_SEND_RESULT_GROUPS`, and the
 * upkeep worker's `worker_lost`): which line says why, and whether Retry can help.
 */

/**
 * The reasons a failed reply may still have reached her: Meta did not answer in time
 * (`no_answer`), or the send was left `sending` and settled by the upkeep worker
 * (`worker_lost`). Mirrors magnozy-be's `INSTAGRAM_TEAM_REPLY_MAYBE_DELIVERED_REASONS`
 * (`instagram-conversation-message.constants.ts`): its retry refuses these without
 * `confirm_resend: true`, so a change there is a change here.
 */
export const MAYBE_SENT_REASONS = ['no_answer', 'worker_lost'] as const;

const MAYBE_SENT = new Set<string>(MAYBE_SENT_REASONS);

/** The refusal of a plain retry on a reply that may already have arrived (`409`). */
export const MAYBE_DELIVERED_REFUSAL = 'instagram_message_maybe_delivered';

/** Whether a failed reply with this reason may already have reached her ("Maybe sent"). */
export function isMaybeSent(reason: string | null): boolean {
  return reason !== null && MAYBE_SENT.has(reason);
}

/** Whether a retry was refused because the reply may already have arrived — confirm, then resend. */
export function isMaybeDeliveredRefusal(error: unknown): boolean {
  return apiErrorReasonOf(error) === MAYBE_DELIVERED_REFUSAL;
}

/** Why a reply was not sent, in the member's words: one line per group. */
export type ReplyFailureGroup =
  'maybe' | 'person' | 'window' | 'policy' | 'account' | 'busy' | 'other';

/**
 * Each server reason's group (D14); a reason missing here — one added later too — is `other`.
 * A `Map`, so a reason never reads an `Object` prototype key.
 */
const GROUP_OF_REASON: ReadonlyMap<string, ReplyFailureGroup> = new Map<
  string,
  ReplyFailureGroup
>([
  ...MAYBE_SENT_REASONS.map((reason) => [reason, 'maybe'] as const),
  // Final for the person: she cannot get messages from this account at all.
  ['person', 'person'],
  ['other_app', 'person'],
  ['conversation_owned_elsewhere', 'person'],
  ['window_closed', 'window'],
  ['blocked', 'policy'],
  ['account_flagged', 'policy'],
  ['app_not_approved', 'policy'],
  ['wrong_permission', 'policy'],
  ['bad_text', 'policy'],
  ['attachment', 'policy'],
  // Fixed by reconnecting the account; then a retry goes.
  ['login_expired', 'account'],
  ['account_not_shared', 'account'],
  ['access_off', 'account'],
  // Meta was busy or limited for a moment.
  ['try_later', 'busy'],
  ['too_fast', 'busy'],
  ['never_connected', 'busy'],
  ['app_limit', 'busy'],
]);

/** The groups where sending the same reply again cannot help, so Retry is not offered. */
const FINAL_GROUPS: ReadonlySet<ReplyFailureGroup> = new Set([
  'person',
  'window',
  'policy',
]);

/** The line each group shows after "Not sent ·" (`maybe`: the "Still not sent" toast only). */
const FAILURE_LINE_KEYS: Readonly<Record<ReplyFailureGroup, string>> = {
  maybe: INBOX_KEYS.message.failure.maybe,
  person: INBOX_KEYS.message.failure.person,
  window: INBOX_KEYS.message.failure.window,
  policy: INBOX_KEYS.message.failure.policy,
  account: INBOX_KEYS.message.failure.account,
  busy: INBOX_KEYS.message.failure.busy,
  other: INBOX_KEYS.message.failure.other,
};

/** A failed reply's reading: its group (`null` — no reason given) and whether Retry can help. */
export interface ReplyFailure {
  group: ReplyFailureGroup | null;
  canRetry: boolean;
}

/** What a failed reply's `failure_reason` says (#7): no reason → no line, Retry offered. */
export function replyFailureOf(reason: string | null): ReplyFailure {
  if (reason === null) return { group: null, canRetry: true };
  const group = GROUP_OF_REASON.get(reason) ?? 'other';
  return { group, canRetry: !FINAL_GROUPS.has(group) };
}

/** The group's line in the member's words; `name` is the chat's handle (the person line). */
export function replyFailureLine({
  group,
  name,
  t,
}: {
  group: ReplyFailureGroup;
  name: string;
  t: TFunction;
}): string {
  return t(FAILURE_LINE_KEYS[group], { name });
}
