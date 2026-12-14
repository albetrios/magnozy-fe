import { describe, expect, it } from 'vitest';

import { automationSummaryOf } from './automation-summary.fixture.ts';

const base = {
  id: 'auto-1',
  name: 'Price list reply',
  status: 'live',
  answersAnything: false,
  followersCount: 0,
} as const;

describe('automationSummaryOf', () => {
  it('is stable for one automation', () => {
    expect(automationSummaryOf(base)).toEqual(automationSummaryOf(base));
  });

  it('takes at most two keywords from the name', () => {
    const { keywords } = automationSummaryOf(base);
    expect(keywords.length).toBeLessThanOrEqual(2);
    for (const word of keywords) expect(base.name.toLowerCase()).toContain(word);
  });

  it('reads the followers gained from the row, none as null', () => {
    expect(automationSummaryOf(base).followersGained).toBeNull();
    expect(automationSummaryOf({ ...base, followersCount: 12 }).followersGained).toBe(12);
  });

  it('has no keywords when it answers anything', () => {
    expect(automationSummaryOf({ ...base, answersAnything: true }).keywords).toEqual([]);
  });
});
