import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { formatAgo } from './format-ago.ts';

const t = ((key: string, values?: { n?: string }) =>
  values?.n ? `${key}:${values.n}` : key) as unknown as TFunction;
const now = Date.parse('2026-12-13T12:00:00Z');
const at = (msAgo: number) => new Date(now - msAgo).toISOString();

describe('formatAgo', () => {
  it('says just now under a minute', () => {
    expect(formatAgo(at(30_000), t, String, now)).toBe('ago.now');
  });

  it('floors minutes, hours and days', () => {
    expect(formatAgo(at(8 * 60_000 + 59_000), t, String, now)).toBe('ago.minutes:8');
    expect(formatAgo(at(21 * 3_600_000 + 1), t, String, now)).toBe('ago.hours:21');
    expect(formatAgo(at(3 * 86_400_000 + 5), t, String, now)).toBe('ago.days:3');
  });

  it('answers nothing for a bad date', () => {
    expect(formatAgo('not a date', t, String, now)).toBe('');
  });
});
