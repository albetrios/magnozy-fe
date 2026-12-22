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
  | 'maybe'
  | 'person'
  | 'elsewhere'
  | 'window'
  | 'limited'
  | 'policy'
  | 'account'
  | 'access'
  | 'busy'
  | 'other';

/**
 * Each server reason's group (D14, regrouped by the lead's review of row 2 — D26); a reason
 * missing here — one added later too — is `other`. A `Map`, so a reason never reads an `Object`
 * prototype key.
 */
const GROUP_OF_REASON: ReadonlyMap<string, ReplyFailureGroup> = new Map<
  string,
  ReplyFailureGroup
>([
  ...MAYBE_SENT_REASONS.map((reason) => [reason, 'maybe'] as const),
  // Final for the person: she cannot get messages from this account at all.
  ['person', 'person'],
  ['other_app', 'person'],
  // Meta's Business Agent or another app owns the chat; magnozy-be's next send tries again.
  ['conversation_owned_elsewhere', 'elsewhere'],
  ['window_closed', 'window'],
  // magnozy-be's temporary stops (`INSTAGRAM_SEND_STOP_GROUPS`): re-tested after hours, so a
  // retry goes once the limit lifts.
  ['blocked', 'limited'],
  ['account_flagged', 'limited'],
  ['app_not_approved', 'limited'],
  // This message itself is refused: sending it again cannot help.
  ['wrong_permission', 'policy'],
  ['bad_text', 'policy'],
  ['attachment', 'policy'],
  // Fixed by reconnecting the account; then a retry goes.
  ['login_expired', 'account'],
  ['account_not_shared', 'account'],
  // Fixed by turning "Allow access to messages" back on in Instagram.
  ['access_off', 'access'],
  // Meta was busy or limited for a moment.
  ['try_later', 'busy'],
  ['too_fast', 'busy'],
  ['never_connected', 'busy'],
  ['app_limit', 'busy'],
]);

/** The groups where sending the same reply again cannot help, so Retry is never offered. */
const FINAL_GROUPS: ReadonlySet<ReplyFailureGroup> = new Set(['person', 'policy']);

/**
 * A group with a "Not sent · <why>" line: every one but `maybe`, whose bubble reads "Maybe sent"
 * and whose failed retry says "Still not confirmed" instead.
 */
export type NotSentGroup = Exclude<ReplyFailureGroup, 'maybe'>;

/** The line each not-sent group shows after "Not sent ·". */
const FAILURE_LINE_KEYS: Readonly<Record<NotSentGroup, string>> = {
  person: INBOX_KEYS.message.failure.person,
  elsewhere: INBOX_KEYS.message.failure.elsewhere,
  window: INBOX_KEYS.message.failure.window,
  limited: INBOX_KEYS.message.failure.limited,
  policy: INBOX_KEYS.message.failure.policy,
  account: INBOX_KEYS.message.failure.account,
  access: INBOX_KEYS.message.failure.access,
  busy: INBOX_KEYS.message.failure.busy,
  other: INBOX_KEYS.message.failure.other,
};

/** A failed reply's group (#7): `null` when it carries no reason. */
export function replyFailureGroupOf(reason: string | null): ReplyFailureGroup | null {
  if (reason === null) return null;
  return GROUP_OF_REASON.get(reason) ?? 'other';
}

/** A failed reply's reading: its group (`null` — no reason given) and whether Retry can help. */
export interface ReplyFailure {
  group: ReplyFailureGroup | null;
  canRetry: boolean;
}

/**
 * What a failed reply's `failure_reason` says (#7): its group, and whether Retry can help — never
 * for the person or a refused message, and only while her reply window is open (magnozy-be's
 * retry checks the window first, so a reply that failed on a closed window can go once she
 * writes again). No reason → no line.
 */
export function replyFailureOf({
  reason,
  isWindowOpen,
}: {
  reason: string | null;
  isWindowOpen: boolean;
}): ReplyFailure {
  const group = replyFailureGroupOf(reason);
  const isFinal = group !== null && FINAL_GROUPS.has(group);
  return { group, canRetry: isWindowOpen && !isFinal };
}

/** The group's line in the member's words; `name` is the chat's handle (the person line). */
export function replyFailureLine({
  group,
  name,
  t,
}: {
  group: NotSentGroup;
  name: string;
  t: TFunction;
}): string {
  return t(FAILURE_LINE_KEYS[group], { name });
}
