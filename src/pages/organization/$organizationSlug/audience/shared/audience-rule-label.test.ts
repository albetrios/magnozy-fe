import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { ruleLabel } from './audience-rule-label.ts';

const t = ((key: string, options?: Record<string, unknown>) =>
  options ? `${key}:${JSON.stringify(options)}` : key) as unknown as TFunction;
const format = (value: number) => value.toLocaleString('en');

describe('ruleLabel', () => {
  it('names relationship rules by their side', () => {
    expect(ruleLabel({ kind: 'email', value: 'has' }, t, format)).toBe(
      'rules.chips.hasEmail',
    );
    expect(ruleLabel({ kind: 'inFlow', value: 'no' }, t, format)).toBe(
      'rules.chips.notInFlow',
    );
  });

  it('formats followers and lists tags', () => {
    expect(
      ruleLabel({ kind: 'followers', compare: 'more', value: 1000 }, t, format),
    ).toBe('rules.chips.followersMore:{"value":"1,000"}');
    expect(
      ruleLabel({ kind: 'tags', match: 'all', values: ['vip', 'new'] }, t, format),
    ).toBe('rules.chips.tagsAll:{"tags":"vip, new"}');
    expect(ruleLabel({ kind: 'tags', match: 'any', values: [] }, t, format)).toBe(
      'rules.chips.tagsEmpty',
    );
  });
});
