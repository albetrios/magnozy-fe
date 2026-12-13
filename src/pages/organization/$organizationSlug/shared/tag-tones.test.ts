import { describe, expect, it } from 'vitest';

import {
  defaultTagColor,
  effectiveTagColor,
  TAG_SWATCHES,
  tagTone,
  tagToneMap,
  toneOfTag,
} from './tag-tones.ts';

describe('tag tones (D121)', () => {
  it('tones a tag by its colour, else by its name', () => {
    const tones = tagToneMap([{ tag: 'vip', color: 'green' }, { tag: 'new' }]);
    expect(tones.get('vip')).toBe('sage');
    expect(toneOfTag(tones, 'new')).toBe(toneOfTag(new Map(), 'new'));
    expect(toneOfTag(new Map(), 'new')).toBe(tagTone({ tag: 'new' }));
  });

  it('gives a tag with no picked colour (or grey) one of the swatches, by name', () => {
    expect(TAG_SWATCHES).toContain(defaultTagColor('lead'));
    expect(defaultTagColor('lead')).toBe(defaultTagColor('lead'));
    expect(effectiveTagColor({ tag: 'lead', color: 'gray' })).toBe(
      defaultTagColor('lead'),
    );
    expect(effectiveTagColor({ tag: 'lead', color: 'red' })).toBe('red');
  });
});
