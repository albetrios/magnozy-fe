/**
 * The texts of the replies magnozy-be refused outright, kept per conversation in memory until
 * that chat's composer puts them back (#59). The composer is one per chat, so a send refused
 * after the member opened another chat would otherwise lose its text with the closed composer.
 * Every refused text is kept — a list per chat, each with the order its Send was pressed, never
 * overwritten (lane 12, #3) — and only a refused send's: drafts are not (lane 9, D21).
 */

/** One refused reply: its text, and when its Send was pressed among this page's sends. */
export interface RefusedReply {
  text: string;
  /** `nextSendOrder()` at the press of Send: the texts come back in the order they were typed. */
  order: number;
}

const refusedReplies = new Map<string, RefusedReply[]>();

/** The open composers, told when a refused reply is kept. */
const listeners = new Set<() => void>();

/** The last order handed to a Send. */
let lastSendOrder = 0;

/** The order of a Send pressed now — later than every Send before it, in any chat. */
export function nextSendOrder(): number {
  lastSendOrder += 1;
  return lastSendOrder;
}

/** Keeps a refused reply's text for its chat, beside any kept before, and tells the composers. */
export function keepRefusedReply({
  conversationId,
  text,
  order,
}: {
  conversationId: string;
  text: string;
  order: number;
}): void {
  const kept = refusedReplies.get(conversationId) ?? [];
  refusedReplies.set(conversationId, [...kept, { text, order }]);
  for (const listener of listeners) listener();
}

/** The replies in the order their Sends were pressed (a copy; the list is left as it is). */
export function inPressOrder(replies: readonly RefusedReply[]): RefusedReply[] {
  return [...replies].sort((first, second) => first.order - second.order);
}

/**
 * Takes every refused reply a chat holds, in the order their Sends were pressed (a later Send
 * refused first still comes after); they are forgotten. None waiting → an empty list.
 */
export function takeRefusedReplies(conversationId: string): RefusedReply[] {
  const kept = refusedReplies.get(conversationId) ?? [];
  refusedReplies.delete(conversationId);
  return inPressOrder(kept);
}

/** Calls `listener` each time a refused reply is kept; answers the unsubscribe. */
export function subscribeRefusedReplies(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
