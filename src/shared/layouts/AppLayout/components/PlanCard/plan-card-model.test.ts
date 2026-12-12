import { describe, expect, it } from 'vitest';

import { planCardAction } from './plan-card-model.ts';

describe('planCardAction', () => {
  it('asks for a card in grace and once lapsed', () => {
    expect(planCardAction('grace', true)).toBe('updateCard');
    expect(planCardAction('read_only', false)).toBe('updateCard');
  });

  it('offers an upgrade on Free and Manage on a paid plan', () => {
    expect(planCardAction('active', false)).toBe('upgrade');
    expect(planCardAction('active', true)).toBe('manage');
  });

  it('never upsells while the subscription is unknown', () => {
    expect(planCardAction('active', undefined)).toBe('manage');
  });
});
