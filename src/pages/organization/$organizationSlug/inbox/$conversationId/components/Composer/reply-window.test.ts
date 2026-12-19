import { describe, expect, it } from 'vitest';

import {
  AD_REPLY_WINDOW_MS,
  herLastMessageAtOf,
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
      herLastAt: iso(sent),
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
      herLastAt: iso(NOW),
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
      herLastAt: iso(adMessage),
      now: NOW,
    });
    expect(window?.kind).toBe('ad');
    expect(window?.startedAt).toBe(adMessage);
  });

  it('reads a window under a day away as standard when her last message is ours to find', () => {
    const herLast = NOW - 2 * 60 * MINUTE;
    const window = replyWindowOf({
      endsAt: iso(herLast + STANDARD_REPLY_WINDOW_MS),
      herLastAt: iso(herLast),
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
      herLastAt: null,
      now: NOW,
    });
    expect(window?.kind).toBe('standard');
  });

  it('reads an ad window in its last day from her last loaded message when ours came after', () => {
    // The review's case: her ad message 6.5 days ago, our replies since, the end under a day away.
    const adMessage = NOW - 6.5 * 24 * 60 * MINUTE;
    const herLastAt = herLastMessageAtOf({
      lastMessage: ourReply(NOW - MINUTE),
      loaded: [
        { sender_type: 'team_member', sent_at: iso(NOW - MINUTE) },
        { sender_type: 'automation', sent_at: iso(adMessage + MINUTE) },
        { sender_type: 'contact', sent_at: iso(adMessage) },
      ],
    });
    const window = replyWindowOf({
      endsAt: iso(adMessage + AD_REPLY_WINDOW_MS),
      herLastAt,
      now: NOW,
    });
    expect(window).toEqual({
      kind: 'ad',
      endsAt: adMessage + AD_REPLY_WINDOW_MS,
      startedAt: adMessage,
    });
  });

  it('gives nothing for an unreadable end', () => {
    expect(replyWindowOf({ endsAt: 'soon', herLastAt: null, now: NOW })).toBeNull();
  });
});

describe('herLastMessageAtOf', () => {
  it('takes the last message when it is hers', () => {
    expect(herLastMessageAtOf({ lastMessage: herMessage(NOW), loaded: [] })).toBe(
      iso(NOW),
    );
  });

  it('else her newest loaded message (the rows are newest first)', () => {
    expect(
      herLastMessageAtOf({
        lastMessage: ourReply(NOW),
        loaded: [
          { sender_type: 'team_member', sent_at: iso(NOW) },
          { sender_type: 'contact', sent_at: iso(NOW - MINUTE) },
          { sender_type: 'contact', sent_at: iso(NOW - 2 * MINUTE) },
        ],
      }),
    ).toBe(iso(NOW - MINUTE));
  });

  it('knows nothing when no loaded message is hers', () => {
    expect(
      herLastMessageAtOf({
        lastMessage: ourReply(NOW),
        loaded: [{ sender_type: 'team_member', sent_at: iso(NOW) }],
      }),
    ).toBeNull();
    expect(herLastMessageAtOf({ lastMessage: null, loaded: [] })).toBeNull();
  });
});
