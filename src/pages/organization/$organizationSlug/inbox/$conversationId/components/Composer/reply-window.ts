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

/**
 * How far "now" may sit from the server's before the reading changes: the conversation page's
 * clock, which the composer reads, ticks once a minute (`useNow`), so it is up to a minute stale, and this device's clock may run a few
 * minutes off. Far under the six days between the two windows.
 */
const CLOCK_SLACK_MS = 5 * 60_000;

/**
 * Whether her reply window is shut now: the server says so (`window.is_open`), or its `ends_at`
 * has passed on this clock since the conversation was read — the one reading for the composer's
 * Send and the log's Retry (lane 12 pre-merge review, D33), so Retry never shows on a window the
 * composer already reads as closed (magnozy-be would refuse it 409).
 */
export function isReplyWindowClosed({
  window,
  now,
}: {
  window: Conversation['window'];
  now: number;
}): boolean {
  return (
    !window.is_open || (window.ends_at !== null && Date.parse(window.ends_at) <= now)
  );
}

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
 * Which window `ends_at` closes (Round 2 #21, D16, D29, D31). magnozy-be ends it at the later of
 * her last message + 24 h and her ad message + 7 days (each less 15 minutes) and names which one in
 * `window.kind` (contract C5): `ad` decides. An end further ahead than a standard window reaches from
 * now is the ad window whatever the kind says — a standard window never ends more than a day ahead,
 * and a server from before C5 sends `standard` for every chat. Without a kind, an end further than
 * that from her own last message, when the last message is hers, is the ad window too. The start is
 * the end less that window, so "ago" is her message's age (never `ends − 24 h`, 15 minutes off).
 * `null` when the end is unreadable.
 */
export function replyWindowOf({
  endsAt,
  kind,
  lastMessage,
  now,
}: {
  endsAt: string;
  kind?: ReplyWindow['kind'];
  lastMessage: Conversation['last_message'] | null;
  now: number;
}): ReplyWindow | null {
  const ends = Date.parse(endsAt);
  if (Number.isNaN(ends)) return null;
  const reach = STANDARD_REPLY_WINDOW_MS + CLOCK_SLACK_MS;
  const herLast =
    lastMessage?.sender_type === 'contact' ? Date.parse(lastMessage.at) : Number.NaN;
  const isAd =
    kind === 'ad' ||
    ends - now > reach ||
    (kind === undefined && !Number.isNaN(herLast) && ends - herLast > reach);
  return {
    kind: isAd ? 'ad' : 'standard',
    endsAt: ends,
    startedAt: ends - (isAd ? AD_REPLY_WINDOW_MS : STANDARD_REPLY_WINDOW_MS),
  };
}
