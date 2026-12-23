import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { BROADCASTS_KEYS } from '../../../broadcasts.constants.ts';
import { needsReconnect, sendingStopLine, stopEndText } from './sending-stop-copy.ts';

const KEYS = BROADCASTS_KEYS.hold;
const END = '2026-12-23T15:30:00.000Z';
const t = ((key: string, values: object) =>
  `${key} ${JSON.stringify(values)}`) as unknown as TFunction;

describe('sendingStopLine', () => {
  it.each([
    ['too_fast', END, KEYS.tooFast],
    ['too_fast', null, KEYS.other],
    ['login_expired', null, KEYS.reconnect],
    ['wrong_permission', null, KEYS.reconnect],
    ['account_not_shared', END, KEYS.reconnect],
    ['access_off', null, KEYS.accessOff],
    ['access_off', END, KEYS.accessOff],
    ['something_new', END, KEYS.until],
    ['something_new', null, KEYS.other],
  ])('words %s ending %s as %s', (reason, stopUntil, key) => {
    const line = sendingStopLine(
      t,
      { reason, stop_until: stopUntil },
      '@sunny',
      () => 'then',
    );
    const timed = key === KEYS.tooFast || key === KEYS.until;
    expect(line).toBe(
      `${key} ${JSON.stringify({ handle: '@sunny', ...(timed ? { time: 'then' } : {}) })}`,
    );
  });

  it('asks for a reconnect only for the stops one ends', () => {
    expect(needsReconnect({ reason: 'login_expired', stop_until: null })).toBe(true);
    expect(needsReconnect({ reason: 'access_off', stop_until: null })).toBe(false);
  });
});

describe('stopEndText', () => {
  /** A viewer's formatter in one zone. */
  const inZone =
    (timeZone: string) => (at: string | Date, options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat('en-GB', { ...options, timeZone }).format(new Date(at));
  const now = new Date('2026-12-23T14:00:00.000Z');

  it('gives the time alone today', () => {
    expect(stopEndText(END, now, inZone('UTC'))).toBe('15:30');
  });

  it('adds the day when it is another day', () => {
    const text = stopEndText('2026-12-24T09:05:00.000Z', now, inZone('UTC'));
    expect(text).toContain('24 Dec');
    expect(text).toContain('09:05');
  });

  it("reads the day in the viewer's zone", () => {
    // 15:30 UTC is already the 24th in Tokyo, where now is still the 23rd.
    expect(stopEndText(END, now, inZone('Asia/Tokyo'))).toContain('24 Dec');
  });
});
