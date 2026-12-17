import { describe, expect, it } from 'vitest';

import { automationSummaryOf } from './automation-summary.ts';

const base = {
  answersAnything: false,
  keywords: ['guide', 'price'],
  firstMessage: 'Here is the guide.',
  firstButtonTitle: 'Get the guide',
  messageCount: 3,
  postId: null,
  followersCount: 0,
} as const;

describe('automationSummaryOf', () => {
  it('reads the row summary: keywords, first message, button and the messages after it', () => {
    expect(automationSummaryOf(base)).toEqual({
      keywords: ['guide', 'price'],
      firstMessage: 'Here is the guide.',
      firstButton: 'Get the guide',
      moreMessages: 2,
      followersGained: null,
    });
  });

  it('counts no more messages without a first one', () => {
    expect(
      automationSummaryOf({ ...base, firstMessage: null, firstButtonTitle: null })
        .moreMessages,
    ).toBe(0);
    expect(automationSummaryOf({ ...base, messageCount: 0 }).moreMessages).toBe(0);
  });

  it('reads the followers gained from the row, none as null', () => {
    expect(automationSummaryOf({ ...base, followersCount: 12 }).followersGained).toBe(12);
  });

  it('has no keywords when it answers anything', () => {
    expect(automationSummaryOf({ ...base, answersAnything: true }).keywords).toEqual([]);
  });
});
