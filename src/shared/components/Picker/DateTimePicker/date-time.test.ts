import { describe, expect, it } from 'vitest';

import { splitDateTime } from './date-time.ts';

describe('splitDateTime', () => {
  it('splits a datetime-local value into its halves', () => {
    expect(splitDateTime('2026-12-20T14:30')).toEqual({
      date: '2026-12-20',
      time: '14:30',
    });
  });

  it('drops seconds from the time half', () => {
    expect(splitDateTime('2026-12-20T14:30:00')).toEqual({
      date: '2026-12-20',
      time: '14:30',
    });
  });

  it('reads an empty value as nothing picked', () => {
    expect(splitDateTime('')).toEqual({ date: null, time: null });
  });
});
