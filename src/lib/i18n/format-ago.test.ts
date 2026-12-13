import { describe, expect, it } from 'vitest';

import { formatAgo } from './format-ago.ts';

const now = Date.parse('2026-12-13T12:00:00Z');
const at = (msAgo: number) => new Date(now - msAgo).toISOString();

describe('formatAgo', () => {
  it('says just now under a minute', () => {
    expect(formatAgo(at(30_000), String, now)).toBe('Just now');
  });

  it('floors minutes, hours and days', () => {
    expect(formatAgo(at(8 * 60_000 + 59_000), String, now)).toBe('8m ago');
    expect(formatAgo(at(21 * 3_600_000 + 1), String, now)).toBe('21h ago');
    expect(formatAgo(at(3 * 86_400_000 + 5), String, now)).toBe('3d ago');
  });

  it('passes the number through the caller’s formatter', () => {
    expect(formatAgo(at(5 * 60_000), (n) => `<${n}>`, now)).toBe('<5>m ago');
  });

  it('answers nothing for a bad date', () => {
    expect(formatAgo('not a date', String, now)).toBe('');
  });
});
