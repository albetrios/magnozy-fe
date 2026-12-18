import { describe, expect, it } from 'vitest';

import { utf8ByteLength } from './utf8-byte-length.ts';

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
