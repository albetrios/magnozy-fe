import { describe, expect, it } from 'vitest';

import { isBlankText, utf8ByteLength } from './reply-text.ts';

describe('utf8ByteLength', () => {
  it('counts a Latin letter as one byte', () => {
    expect(utf8ByteLength('')).toBe(0);
    expect(utf8ByteLength('hello')).toBe(5);
  });

  it('counts a Gujarati letter as three bytes', () => {
    expect(utf8ByteLength('ક')).toBe(3);
    expect(utf8ByteLength('ક'.repeat(333))).toBe(999);
    expect(utf8ByteLength('ક'.repeat(338))).toBe(1014);
  });

  it('counts an emoji as four bytes and a joined emoji by its parts', () => {
    expect(utf8ByteLength('😀')).toBe(4);
    // 👩 (4) + zero-width joiner (3) + 💻 (4).
    expect(utf8ByteLength('👩‍💻')).toBe(11);
  });

  it('tells 1,000 bytes from 1,001', () => {
    expect(utf8ByteLength('a'.repeat(1000))).toBe(1000);
    expect(utf8ByteLength('a'.repeat(1001))).toBe(1001);
  });
});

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
});
