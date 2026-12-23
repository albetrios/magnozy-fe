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

  it.each([
    ['café lover', 'cafe\u0301 lover', 'caf\u00e9 lover'],
    ['naïve fan', 'nai\u0308ve fan', 'na\u00efve fan'],
    ['ज़रूरी', '\u095b\u0930\u0942\u0930\u0940', '\u091c\u093c\u0930\u0942\u0930\u0940'],
  ])('reads both spellings of %s as one tag (Round 5 bug 9)', (_tag, left, right) => {
    expect(left).not.toBe(right);
    expect(normalizeTag(left)).toBe(normalizeTag(right));
  });

  it('keeps different words apart', () => {
    expect(normalizeTag('café')).not.toBe(normalizeTag('cafe'));
  });
});
