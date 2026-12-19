import { describe, expect, it } from 'vitest';

import {
  AD_REPLY_WINDOW_MS,
  replyWindowOf,
  STANDARD_REPLY_WINDOW_MS,
} from './reply-window.ts';

const MINUTE = 60_000;
const NOW = Date.parse('2026-12-19T07:21:57Z');
const iso = (ms: number) => new Date(ms).toISOString();
const herMessage = (at: number) => ({
  sender_type: 'contact' as const,
  kind: 'text',
  preview: 'hi',
  at: iso(at),
});
const ourReply = (at: number) => ({
  ...herMessage(at),
  sender_type: 'team_member' as const,
});

describe('replyWindowOf', () => {
  it("pins magnozy-be's two windows: 24 h and 7 days, each less 15 minutes", () => {
    expect(STANDARD_REPLY_WINDOW_MS).toBe((24 * 60 - 15) * MINUTE);
    expect(AD_REPLY_WINDOW_MS).toBe((7 * 24 * 60 - 15) * MINUTE);
  });

  it('reads a standard window from her last message, its start that message', () => {
    const sent = NOW - MINUTE;
    const window = replyWindowOf({
      endsAt: iso(sent + STANDARD_REPLY_WINDOW_MS),
      lastMessage: herMessage(sent),
      now: NOW,
    });
    // "ago" is 1 minute — not 16 (ends − 24 h), the QA's normal chat.
    expect(window).toEqual({
      kind: 'standard',
      endsAt: sent + STANDARD_REPLY_WINDOW_MS,
      startedAt: sent,
    });
  });

  it('reads an end further ahead than a standard window can reach as the ad window', () => {
    // The QA's ad chat: her message just now, the end 7 days less 15 minutes later.
    const window = replyWindowOf({
      endsAt: iso(NOW + AD_REPLY_WINDOW_MS),
      lastMessage: herMessage(NOW),
      now: NOW,
    });
    expect(window).toEqual({
      kind: 'ad',
      endsAt: NOW + AD_REPLY_WINDOW_MS,
      startedAt: NOW,
    });
  });

  it('reads an ad window in its last day from her own earlier last message', () => {
    const adMessage = NOW - 6.5 * 24 * 60 * MINUTE;
    const window = replyWindowOf({
      endsAt: iso(adMessage + AD_REPLY_WINDOW_MS),
      lastMessage: herMessage(adMessage),
      now: NOW,
    });
    expect(window?.kind).toBe('ad');
    expect(window?.startedAt).toBe(adMessage);
  });

  it('reads a window under a day away as standard when the last message is ours', () => {
    const herLast = NOW - 2 * 60 * MINUTE;
    const window = replyWindowOf({
      endsAt: iso(herLast + STANDARD_REPLY_WINDOW_MS),
      lastMessage: ourReply(NOW - MINUTE),
      now: NOW,
    });
    expect(window).toEqual({
      kind: 'standard',
      endsAt: herLast + STANDARD_REPLY_WINDOW_MS,
      startedAt: herLast,
    });
  });

  it("allows this device's clock a minute behind the server's", () => {
    const window = replyWindowOf({
      endsAt: iso(NOW + 30_000 + STANDARD_REPLY_WINDOW_MS),
      lastMessage: null,
      now: NOW,
    });
    expect(window?.kind).toBe('standard');
  });

  it('gives nothing for an unreadable end', () => {
    expect(replyWindowOf({ endsAt: 'soon', lastMessage: null, now: NOW })).toBeNull();
  });
});
