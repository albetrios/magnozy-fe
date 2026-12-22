import { describe, expect, it } from 'vitest';

import type { TriggerType } from './automation-contracts.ts';
import { hasHelloStep } from './trigger-catalog.ts';

/** The starts the builder draws without "Say hello first" (bug 35): a hello there goes unseen. */
const STARTS_WITHOUT_HELLO = [
  'ref_link',
  'starter_question',
  'story_reply',
  'story_mention',
  'story_repost',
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
});
