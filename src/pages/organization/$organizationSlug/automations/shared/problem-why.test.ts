import { describe, expect, it } from 'vitest';

import { type WhyGroup, whyLinesOf } from './problem-why.ts';

/** Every value of magnozy-be's `INSTAGRAM_MESSAGE_REASONS`, with the group the card shows it in. */
const REASONS: Record<string, WhyGroup> = {
  opted_out: 'person',
  hour_limit: 'late',
  duplicate: 'person',
  window_closed: 'person',
  deleted_comment: 'person',
  person_error: 'person',
  wrong_permission: 'permission',
  once_per_post: 'person',
  // Endings a team or a clean-up chose: no line of their own.
  broadcast_cancelled: 'other',
  recent_broadcast: 'person',
  owner_chat: 'person',
  plan_feature_off: 'plan',
  contact_excluded: 'person',
  automation_deleted: 'other',
  contact_deleted: 'person',
  restore: 'other',
  cancelled_by_owner: 'other',
  answered: 'person',
  replaced: 'person',
  wait_expired: 'late',
  expired: 'late',
  reply_too_old: 'late',
  live_ended: 'late',
  plan_limit: 'plan',
  plan_downgrade: 'plan',
  bad_text: 'text',
  tries_used_up: 'triesUsedUp',
  attachment_failed: 'file',
  no_answer: 'unconfirmed',
  worker_lost: 'unconfirmed',
  // Only ever on a message that went out.
  assumed_following: 'other',
  following: 'other',
  not_following: 'other',
  unsent: 'person',
  conversation_owned_elsewhere: 'routing',
  replied: 'person',
};

describe('whyLinesOf (#29)', () => {
  it.each(Object.entries(REASONS))('puts %s under %s', (reason, group) => {
    expect(whyLinesOf([{ reason, count: 2 }])).toEqual([
      expect.objectContaining({ group, count: 2 }),
    ]);
  });

  it('adds up one group, the largest first, and keeps an unknown reason as other', () => {
    expect(
      whyLinesOf([
        { reason: 'wrong_permission', count: 4 },
        { reason: 'no_answer', count: 3 },
        { reason: 'worker_lost', count: 2 },
        { reason: 'something_new', count: 1 },
      ]),
    ).toEqual([
      { group: 'unconfirmed', count: 5, action: null },
      { group: 'permission', count: 4, action: 'reconnect' },
      { group: 'other', count: 1, action: null },
    ]);
  });

  it('offers a retry only for messages the server sends again: the ones that used up their tries', () => {
    const retried = Object.keys(REASONS).filter(
      (reason) => whyLinesOf([{ reason, count: 1 }])[0]?.action === 'retry',
    );
    expect(retried).toEqual(['tries_used_up']);
  });
});
