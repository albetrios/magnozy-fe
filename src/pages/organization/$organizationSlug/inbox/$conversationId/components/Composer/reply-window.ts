import type { Conversation } from '../../../shared/inbox-contracts.ts';

/**
 * magnozy-be's standard reply window (`CONTACT_CHAT_WINDOW_MS`, `contact.constants.ts`): 24 hours
 * less 15 minutes after her last message.
 */
export const STANDARD_REPLY_WINDOW_MS = (24 * 60 - 15) * 60_000;

/**
 * magnozy-be's window of a chat she started from a Click-to-Message ad (`CONTACT_AD_CHAT_WINDOW_MS`):
 * up to 7 days less 15 minutes after her message from the ad.
 */
export const AD_REPLY_WINDOW_MS = (7 * 24 * 60 - 15) * 60_000;

/** How far this device's clock may sit from the server's before the reading changes. */
const CLOCK_SLACK_MS = 60_000;

/** The reply window as the composer line tells it. */
export interface ReplyWindow {
  /** `ad` — the 7-day window of a chat from an ad; `standard` — 24 hours after her last message. */
  kind: 'standard' | 'ad';
  /** When it closes (epoch ms) — the server's `window.ends_at`. */
  endsAt: number;
  /** When it started (epoch ms) — her last message, or her message from the ad. */
  startedAt: number;
}

/**
 * Which window `ends_at` closes (Round 2 #21, D16). magnozy-be ends it at the later of her last
 * message + 24 h and her ad message + 7 days (each less 15 minutes) and sends only the end, so the
 * kind is read from it: an end further ahead than a standard window reaches from now — or from her
 * own last message, when the last message is hers — is the ad window. The start is the end less
 * that window, so "ago" is her message's age (never `ends − 24 h`, 15 minutes off). `null` when
 * the end is unreadable.
 */
export function replyWindowOf({
  endsAt,
  lastMessage,
  now,
}: {
  endsAt: string;
  lastMessage: Conversation['last_message'] | null;
  now: number;
}): ReplyWindow | null {
  const ends = Date.parse(endsAt);
  if (Number.isNaN(ends)) return null;
  const reach = STANDARD_REPLY_WINDOW_MS + CLOCK_SLACK_MS;
  const herLast =
    lastMessage?.sender_type === 'contact' ? Date.parse(lastMessage.at) : Number.NaN;
  const isAd = ends - now > reach || (!Number.isNaN(herLast) && ends - herLast > reach);
  return {
    kind: isAd ? 'ad' : 'standard',
    endsAt: ends,
    startedAt: ends - (isAd ? AD_REPLY_WINDOW_MS : STANDARD_REPLY_WINDOW_MS),
  };
}
