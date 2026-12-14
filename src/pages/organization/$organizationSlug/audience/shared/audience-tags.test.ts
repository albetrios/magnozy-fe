import { describe, expect, it } from 'vitest';

import { normalizeTag } from './audience-tags.ts';

describe('audience tags', () => {
  it('keeps a tag as meepzo-be does', () => {
    expect(normalizeTag('  VIP, Gold ')).toBe('vip  gold');
  });
});
