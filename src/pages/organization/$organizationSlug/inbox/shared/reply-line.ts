/**
 * Each chat's line of replies (Round 3 bug 12). A reply, a file or a retry waits until the one
 * before it in the same chat is answered, so the customer gets them in the order they were sent
 * here. In memory, outside the chat's screen: a waiting reply still goes when the member opens
 * another chat. TanStack's own mutation `scope` is not used: it holds a waiting write back while
 * the tab is hidden.
 */
const lastInLine = new Map<string, Promise<void>>();

/**
 * Runs `send` at its turn in the chat's line. One that fails does not hold the ones after it.
 */
export async function sendInTurn<T>({
  conversationId,
  send,
}: {
  conversationId: string;
  send: () => Promise<T>;
}): Promise<T> {
  const before = lastInLine.get(conversationId);
  let leave = () => {};
  const done = new Promise<void>((resolve) => {
    leave = resolve;
  });
  lastInLine.set(conversationId, done);
  try {
    await before;
    return await send();
  } finally {
    leave();
    if (lastInLine.get(conversationId) === done) lastInLine.delete(conversationId);
  }
}

/** How many replies this tab still has to send. */
let unsent = 0;

/** The browser's own "leave this page?" question. */
function askBeforeLeaving(event: BeforeUnloadEvent): void {
  event.preventDefault();
}

/**
 * Closing or reloading the tab asks first until `sending` settles: the replies still in line
 * live in this tab only.
 */
export function guardUnsentReply(sending: Promise<unknown>): void {
  if (unsent === 0) window.addEventListener('beforeunload', askBeforeLeaving);
  unsent += 1;
  const settle = () => {
    unsent -= 1;
    if (unsent === 0) window.removeEventListener('beforeunload', askBeforeLeaving);
  };
  sending.then(settle, settle);
}
