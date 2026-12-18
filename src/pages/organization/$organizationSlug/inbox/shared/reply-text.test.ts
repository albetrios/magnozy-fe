import { describe, expect, it } from 'vitest';

import { isBlankText } from './reply-text.ts';

describe('isBlankText', () => {
  it('reads empty text and plain whitespace as blank', () => {
    expect(isBlankText('')).toBe(true);
    expect(isBlankText('   \n\t ')).toBe(true);
    expect(isBlankText('\u00A0')).toBe(true);
  });

  it('reads zero-width and other invisible characters as blank', () => {
    expect(isBlankText('\u200B\u200B')).toBe(true);
    expect(isBlankText('\uFEFF')).toBe(true);
    expect(isBlankText('\u2060')).toBe(true);
    expect(isBlankText(' \u200D\u00AD\u2800\u0001 ')).toBe(true);
  });

  it('reads text with one visible character as not blank', () => {
    expect(isBlankText('\u200Bk\u200B')).toBe(false);
    expect(isBlankText('ક')).toBe(false);
    expect(isBlankText('👩‍💻')).toBe(false);
  });

  // magnozy-be's `isBlankText` never calls a NUL blank — `hasNulCharacter` refuses it on
  // its own. Here a lone U+0000 is a control character like any other: blank.
  it('reads U+0000 as blank, unlike magnozy-be, which refuses it on its own', () => {
    expect(isBlankText('\u0000')).toBe(true);
    expect(isBlankText(' \u0000 ')).toBe(true);
  });
});
