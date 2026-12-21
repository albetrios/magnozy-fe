import { describe, expect, it } from 'vitest';

import { normalizeTag } from './audience-tags.ts';

describe('audience tags', () => {
  it('keeps a tag as magnozy-be does', () => {
    expect(normalizeTag('  VIP, Gold ')).toBe('vip gold');
  });

  it('squeezes every run of inner spaces to one', () => {
    expect(normalizeTag('Sale,  2026')).toBe('sale 2026');
    expect(normalizeTag('Sale  2026')).toBe('sale 2026');
    expect(normalizeTag('Sale\t\u00A02026')).toBe('sale 2026');
  });
});
