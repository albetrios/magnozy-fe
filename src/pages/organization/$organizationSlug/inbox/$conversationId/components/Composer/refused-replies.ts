/**
 * The texts of the replies magnozy-be refused outright, kept per conversation in memory until that
 * chat's composer puts them back (#59), in the order they were sent (Round 3 bug 12). The
 * composer is one per chat, so a send refused after the member opened another chat would
 * otherwise lose its text with the closed composer. Only a refused send's text is kept — drafts
 * are not (D21).
 */
const refusedReplies = new Map<string, string[]>();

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
  refusedReplies.set(conversationId, [
    ...(refusedReplies.get(conversationId) ?? []),
    text,
  ]);
  for (const listener of listeners) listener();
}

/** Takes a chat's refused texts that still wait, first sent first; they are forgotten. */
export function takeRefusedReplies(conversationId: string): string[] {
  const texts = refusedReplies.get(conversationId) ?? [];
  refusedReplies.delete(conversationId);
  return texts;
}

/**
 * What the box holds once `texts` are back in it, a line each: after the refused text put back
 * before them (`restored`, when the box still starts with it) and ahead of anything typed since,
 * so neither a refused reply nor a draft is lost.
 */
export function putBack({
  draft,
  restored,
  texts,
}: {
  draft: string;
  restored: string;
  texts: readonly string[];
}): { draft: string; restored: string } {
  const isStillThere = draft === restored || draft.startsWith(`${restored}\n`);
  const kept = isStillThere ? restored : '';
  const typed = draft.slice(kept.length).replace(/^\n/, '');
  const back = [kept, ...texts].filter(Boolean).join('\n');
  return { draft: typed ? `${back}\n${typed}` : back, restored: back };
}

/** Calls `listener` each time a refused reply is kept; answers the unsubscribe. */
export function subscribeRefusedReplies(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
