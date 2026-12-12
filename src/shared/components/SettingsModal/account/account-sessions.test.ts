import { describe, expect, it } from 'vitest';

import { isPhoneSession, sessionTitle } from './account-sessions.ts';

const base = {
  id: 's',
  device: null,
  browser: null,
  ipAddress: null,
  lastActiveAt: '2026-12-01T00:00:00.000Z',
  current: false,
};

describe('account-sessions', () => {
  it('joins device and browser', () => {
    expect(sessionTitle({ ...base, device: 'macOS', browser: 'Chrome' })).toBe(
      'macOS · Chrome',
    );
    expect(sessionTitle({ ...base, browser: 'Safari' })).toBe('Safari');
    expect(sessionTitle(base)).toBeNull();
  });

  it('spots a phone', () => {
    expect(isPhoneSession({ ...base, device: 'iPhone' })).toBe(true);
    expect(isPhoneSession({ ...base, device: 'Windows' })).toBe(false);
  });
});
