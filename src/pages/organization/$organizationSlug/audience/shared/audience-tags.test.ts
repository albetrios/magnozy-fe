import { describe, expect, it } from 'vitest';

import { normalizeTag, tagToneMap, toneOfTag } from './audience-tags.ts';

describe('audience tags', () => {
  it('tones a tag by its colour, else by its name', () => {
    const tones = tagToneMap([
      { tag: 'vip', contact_count: 3, color: 'green' },
      { tag: 'new', contact_count: 1 },
    ]);
    expect(tones.get('vip')).toBe('sage');
    expect(toneOfTag(tones, 'new')).toBe(toneOfTag(new Map(), 'new'));
  });

  it('keeps a tag as meepzo-be does', () => {
    expect(normalizeTag('  VIP, Gold ')).toBe('vip  gold');
  });
});
