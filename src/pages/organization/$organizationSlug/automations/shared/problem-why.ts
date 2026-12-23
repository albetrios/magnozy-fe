import type { HealthProblem } from './automation-contracts.ts';

/** Why messages did not go out, as the builder's card words it: one line and one next step each (#29). */
export type WhyGroup =
  | 'permission'
  | 'text'
  | 'file'
  | 'triesUsedUp'
  | 'unconfirmed'
  | 'late'
  | 'plan'
  | 'person'
  | 'routing'
  | 'other';

/** The group of each reason magnozy-be gives a message (`INSTAGRAM_MESSAGE_REASONS`). */
const GROUP_OF_REASON: Readonly<Record<string, WhyGroup>> = {
  wrong_permission: 'permission',
  bad_text: 'text',
  attachment_failed: 'file',
  tries_used_up: 'triesUsedUp',
  // Sent, never confirmed: the server keeps them as unknown and its retry leaves them out.
  no_answer: 'unconfirmed',
  worker_lost: 'unconfirmed',
  expired: 'late',
  reply_too_old: 'late',
  hour_limit: 'late',
  live_ended: 'late',
  wait_expired: 'late',
  plan_feature_off: 'plan',
  plan_limit: 'plan',
  plan_downgrade: 'plan',
  opted_out: 'person',
  duplicate: 'person',
  window_closed: 'person',
  deleted_comment: 'person',
  person_error: 'person',
  once_per_post: 'person',
  recent_broadcast: 'person',
  owner_chat: 'person',
  contact_excluded: 'person',
  contact_deleted: 'person',
  answered: 'person',
  replaced: 'person',
  replied: 'person',
  unsent: 'person',
  conversation_owned_elsewhere: 'routing',
};

/** What the button beside a group does; a group where none can help has no button. */
export type WhyAction = 'reconnect' | 'edit' | 'retry';

const ACTION_OF_GROUP: Readonly<Partial<Record<WhyGroup, WhyAction>>> = {
  permission: 'reconnect',
  text: 'edit',
  file: 'edit',
  triesUsedUp: 'retry',
};

/** One line of the card: how many messages, why, and what helps. */
export interface WhyLine {
  group: WhyGroup;
  count: number;
  action: WhyAction | null;
}

/** Pure: a problem's reasons as the card's lines, the largest group first; an unknown reason is `other`. */
export function whyLinesOf(reasons: HealthProblem['reasons']): WhyLine[] {
  const counts = new Map<WhyGroup, number>();
  for (const { reason, count } of reasons) {
    const group = GROUP_OF_REASON[reason] ?? 'other';
    counts.set(group, (counts.get(group) ?? 0) + count);
  }
  return [...counts]
    .map(([group, count]) => ({ group, count, action: ACTION_OF_GROUP[group] ?? null }))
    .sort((left, right) => right.count - left.count);
}
