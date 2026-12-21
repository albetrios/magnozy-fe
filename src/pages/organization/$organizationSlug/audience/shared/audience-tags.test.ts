import { describe, expect, it } from 'vitest';

import { normalizeTag } from './audience-tags.ts';

describe('audience tags', () => {
  it('keeps a tag as magnozy-be does', () => {
    expect(normalizeTag('  VIP, Gold ')).toBe('vip gold');
  });

  it('collapses every run of white space to one space (#56, C4)', () => {
    expect(normalizeTag('sale  2026')).toBe('sale 2026');
    expect(normalizeTag('sale \t\n 2026')).toBe('sale 2026');
    expect(normalizeTag('sale\u00a0\u00a02026')).toBe('sale 2026');
    expect(normalizeTag('sale ,, 2026')).toBe('sale 2026');
    expect(normalizeTag('sale 2026')).toBe(normalizeTag('sale  2026'));
  });

  it('squeezes every run of inner spaces to one', () => {
    expect(normalizeTag('Sale,  2026')).toBe('sale 2026');
    expect(normalizeTag('Sale  2026')).toBe('sale 2026');
    expect(normalizeTag('Sale\t\u00A02026')).toBe('sale 2026');
  });
});
