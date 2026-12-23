import { describe, expect, it } from 'vitest';

import type { TriggerType } from './automation-contracts.ts';
import { hasHelloStep, TRIGGER_META } from './trigger-catalog.ts';

/** The starts the builder draws without "Say hello first" (bug 35): a hello there goes unseen. */
const STARTS_WITHOUT_HELLO = [
  'ref_link',
  'starter_question',
  'story_reply',
  'story_mention',
  'story_repost',
  'shared_post',
  'first_message',
  'default_reply',
  'tag_added',
  'tag_removed',
  'ad_message',
] as const satisfies readonly TriggerType[];

/** The starts that keep the step: the comments, and a keyword in a DM. */
const STARTS_WITH_HELLO = [
  'comment',
  'mention',
  'live_comment',
  'ad_comment',
  'dm_keyword',
] as const satisfies readonly TriggerType[];

describe('hasHelloStep (bug 35)', () => {
  it.each(STARTS_WITHOUT_HELLO)('gives %s no hello step', (trigger) => {
    expect(hasHelloStep(trigger)).toBe(false);
  });

  it.each(STARTS_WITH_HELLO)('keeps the hello step on %s', (trigger) => {
    expect(hasHelloStep(trigger)).toBe(true);
  });

  it('decides it for every way to start', () => {
    expect([...STARTS_WITHOUT_HELLO, ...STARTS_WITH_HELLO].toSorted()).toEqual(
      Object.keys(TRIGGER_META).toSorted(),
    );
  });
});
