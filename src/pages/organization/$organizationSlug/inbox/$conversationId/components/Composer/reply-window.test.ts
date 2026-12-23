import { describe, expect, it } from 'vitest';

import {
  AD_REPLY_WINDOW_MS,
  isReplyWindowClosed,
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

describe('isReplyWindowClosed — one reading for Send and Retry (D33)', () => {
  it('reads closed when the server says so', () => {
    expect(
      isReplyWindowClosed({
        window: { is_open: false, ends_at: iso(NOW + MINUTE) },
        now: NOW,
      }),
    ).toBe(true);
  });

  it('reads closed once its end has passed on this clock, though the read said open', () => {
    expect(
      isReplyWindowClosed({ window: { is_open: true, ends_at: iso(NOW) }, now: NOW }),
    ).toBe(true);
    expect(
      isReplyWindowClosed({
        window: { is_open: true, ends_at: iso(NOW - MINUTE) },
        now: NOW,
      }),
    ).toBe(true);
  });

  it('reads open before its end, and with no end', () => {
    expect(
      isReplyWindowClosed({
        window: { is_open: true, ends_at: iso(NOW + MINUTE) },
        now: NOW,
      }),
    ).toBe(false);
    expect(
      isReplyWindowClosed({ window: { is_open: true, ends_at: null }, now: NOW }),
    ).toBe(false);
  });
});

describe('replyWindowOf — the server names the window (window.kind, contract C5)', () => {
  // The review's case: her ad message 6.5 days ago, our reply the last, the end under a day away —
  // nothing on the end alone says it is the ad window.
  const adMessage = NOW - 6.5 * 24 * 60 * MINUTE;

  it('takes `ad` as the 7-day window, even in its last day after our reply', () => {
    expect(
      replyWindowOf({
        endsAt: iso(adMessage + AD_REPLY_WINDOW_MS),
        kind: 'ad',
        lastMessage: ourReply(NOW - MINUTE),
        now: NOW,
      }),
    ).toEqual({
      kind: 'ad',
      endsAt: adMessage + AD_REPLY_WINDOW_MS,
      startedAt: adMessage,
    });
  });

  it('takes `standard` as the 24-hour window when its end is within a day', () => {
    const sent = NOW - MINUTE;
    expect(
      replyWindowOf({
        endsAt: iso(sent + STANDARD_REPLY_WINDOW_MS),
        kind: 'standard',
        lastMessage: ourReply(NOW),
        now: NOW,
      }),
    ).toEqual({
      kind: 'standard',
      endsAt: sent + STANDARD_REPLY_WINDOW_MS,
      startedAt: sent,
    });
  });

  it('reads an end ~6 days away as the ad window even when it says `standard` (a server before C5)', () => {
    // A server before C5 sends `standard` for every chat; a standard window never ends more than a
    // day ahead, so this end is her ad window: 6 days left, started a day ago.
    const adSent = NOW - 24 * 60 * MINUTE;
    expect(
      replyWindowOf({
        endsAt: iso(adSent + AD_REPLY_WINDOW_MS),
        kind: 'standard',
        lastMessage: ourReply(NOW - MINUTE),
        now: NOW,
      }),
    ).toEqual({
      kind: 'ad',
      endsAt: adSent + AD_REPLY_WINDOW_MS,
      startedAt: adSent,
    });
  });

  it('keeps `standard` for an end just past a day when the clock slack covers it', () => {
    const sent = NOW + 4 * MINUTE; // this device's clock 4 minutes behind the server's
    const window = replyWindowOf({
      endsAt: iso(sent + STANDARD_REPLY_WINDOW_MS),
      kind: 'standard',
      lastMessage: herMessage(sent),
      now: NOW,
    });
    expect(window?.kind).toBe('standard');
  });

  it('without a kind (an older server) the same chat falls back to reading the end', () => {
    const window = replyWindowOf({
      endsAt: iso(adMessage + AD_REPLY_WINDOW_MS),
      lastMessage: ourReply(NOW - MINUTE),
      now: NOW,
    });
    // What the end alone allows: the 24-hour window.
    expect(window?.kind).toBe('standard');
  });
});

describe('replyWindowOf — without window.kind', () => {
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

  it("allows a minute's stale tick and this device's clock a few minutes behind", () => {
    const window = replyWindowOf({
      endsAt: iso(NOW + 4 * MINUTE + STANDARD_REPLY_WINDOW_MS),
      lastMessage: null,
      now: NOW,
    });
    expect(window?.kind).toBe('standard');
  });

  it('gives nothing for an unreadable end', () => {
    expect(replyWindowOf({ endsAt: 'soon', lastMessage: null, now: NOW })).toBeNull();
  });
});
