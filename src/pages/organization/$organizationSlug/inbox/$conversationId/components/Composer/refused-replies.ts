/**
 * The text of a reply magnozy-be refused outright, kept per conversation in memory until that
 * chat's composer puts it back (#59). The composer is one per chat, so a send refused after
 * the member opened another chat would otherwise lose its text with the closed composer. Only a
 * refused send's text is kept — drafts are not (D21).
 */
const refusedReplies = new Map<string, string>();

/** The open composers, told when a refused reply is kept. */
const listeners = new Set<() => void>();

/** Keeps a refused reply's text for its chat and tells the open composers. */
export function keepRefusedReply({
  conversationId,
  text,
}: {
  conversationId: string;
  text: string;
}): void {
  refusedReplies.set(conversationId, text);
  for (const listener of listeners) listener();
}

/** Takes a chat's refused reply text, if one waits; it is forgotten either way. */
export function takeRefusedReply(conversationId: string): string | undefined {
  const text = refusedReplies.get(conversationId);
  refusedReplies.delete(conversationId);
  return text;
}

/** Calls `listener` each time a refused reply is kept; answers the unsubscribe. */
export function subscribeRefusedReplies(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
