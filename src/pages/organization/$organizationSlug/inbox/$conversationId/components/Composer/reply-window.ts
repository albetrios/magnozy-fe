import type { Conversation, Message } from '../../../shared/inbox-contracts.ts';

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
 * How far "now" may sit from the server's before the reading changes: the composer's clock ticks
 * once a minute (`useNow`), so it is up to a minute stale, and this device's clock may run a few
 * minutes off. Far under the six days between the two windows.
 */
const CLOCK_SLACK_MS = 5 * 60_000;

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
 * When she last wrote, as far as this tab knows: the conversation's last message when it is hers,
 * else her newest message among the thread's loaded ones (`loaded` is newest first, one contiguous
 * run back from the newest, so the first of hers in it is her last). `null` when neither shows one
 * — her last message is older than every loaded page.
 */
export function herLastMessageAtOf({
  lastMessage,
  loaded,
}: {
  lastMessage: Conversation['last_message'] | null;
  loaded: readonly Pick<Message, 'sender_type' | 'sent_at'>[];
}): string | null {
  if (lastMessage?.sender_type === 'contact') return lastMessage.at;
  return loaded.find((message) => message.sender_type === 'contact')?.sent_at ?? null;
}

/**
 * Which window `ends_at` closes (Round 2 #21, D16). magnozy-be ends it at the later of her last
 * message + 24 h and her ad message + 7 days (each less 15 minutes) and sends only the end, so the
 * kind is read from it: an end further ahead than a standard window reaches from now — or from her
 * last message ({@link herLastMessageAtOf}) — is the ad window. The start is the end less that
 * window, so "ago" is her message's age (never `ends − 24 h`, 15 minutes off). `null` when the end
 * is unreadable. Not knowable here: an ad window in its last day whose last messages are ours and
 * whose last of hers is older than every loaded page reads as standard (AS-BUILT › Standing
 * deviations; the server's window kind would settle it).
 */
export function replyWindowOf({
  endsAt,
  herLastAt,
  now,
}: {
  endsAt: string;
  herLastAt: string | null;
  now: number;
}): ReplyWindow | null {
  const ends = Date.parse(endsAt);
  if (Number.isNaN(ends)) return null;
  const reach = STANDARD_REPLY_WINDOW_MS + CLOCK_SLACK_MS;
  const herLast = herLastAt === null ? Number.NaN : Date.parse(herLastAt);
  const isAd = ends - now > reach || (!Number.isNaN(herLast) && ends - herLast > reach);
  return {
    kind: isAd ? 'ad' : 'standard',
    endsAt: ends,
    startedAt: ends - (isAd ? AD_REPLY_WINDOW_MS : STANDARD_REPLY_WINDOW_MS),
  };
}
