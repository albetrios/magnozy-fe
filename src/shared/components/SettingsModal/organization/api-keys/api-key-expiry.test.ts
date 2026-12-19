import { describe, expect, it } from 'vitest';

import { expiryDays, isApiKeyExpired, oldestFirst } from './api-key-expiry.ts';

describe('api-key-expiry', () => {
  it('maps chips to days', () => {
    expect(expiryDays('never')).toBeNull();
    expect(expiryDays('month')).toBe(30);
    expect(expiryDays('quarter')).toBe(90);
    expect(expiryDays('year')).toBe(365);
  });

  it('orders keys oldest first', () => {
    const rows = [{ createdAt: '2026-12-02' }, { createdAt: '2026-11-01' }];
    expect(oldestFirst(rows).map((row) => row.createdAt)).toEqual([
      '2026-11-01',
      '2026-12-02',
    ]);
  });

  it('reads a key as expired once its expiry is reached, never one without (Round 2 #22)', () => {
    const now = Date.parse('2026-12-19T12:00:00Z');
    expect(isApiKeyExpired({ expiresAt: '2026-12-19T12:00:00Z' }, now)).toBe(true);
    expect(isApiKeyExpired({ expiresAt: '2026-12-01T00:00:00Z' }, now)).toBe(true);
    expect(isApiKeyExpired({ expiresAt: '2026-12-19T12:00:01Z' }, now)).toBe(false);
    expect(isApiKeyExpired({}, now)).toBe(false);
  });
});
