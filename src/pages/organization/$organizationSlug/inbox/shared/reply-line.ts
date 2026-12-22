import { AppError } from '@/shared/errors/AppError.ts';
import { FRONTEND_ERROR_CODES } from '@/shared/errors/frontend-error-codes.ts';
import { getActiveOrganizationId } from '@/shared/tenancy/organization-context.ts';

/**
 * Each chat's line of replies (Round 3 bug 12). A reply, a file or a retry waits until the one
 * before it in the same chat is answered, so the customer gets them in the order they were sent
 * here. In memory, outside the chat's screen: a waiting reply still goes when the member opens
 * another chat. TanStack's own mutation `scope` is not used: it holds a waiting write back while
 * the tab is hidden.
 */
const lastInLine = new Map<string, Promise<void>>();

/**
 * Runs `send` at its turn in the chat's line. One that fails does not hold the ones after it. When
 * the member moved to another workspace before its turn, it is refused (`WORKSPACE_SWITCHED`, "not
 * saved because you switched"): sent now, it would go out with the other workspace's token.
 */
export async function sendInTurn<T>({
  conversationId,
  organizationId,
  send,
}: {
  conversationId: string;
  /** The workspace the reply was written in. */
  organizationId: string | null;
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
    if (getActiveOrganizationId() !== organizationId) {
      throw new AppError(
        FRONTEND_ERROR_CODES.WORKSPACE_SWITCHED,
        409,
        FRONTEND_ERROR_CODES.WORKSPACE_SWITCHED,
      );
    }
    return await send();
  } finally {
    leave();
    if (lastInLine.get(conversationId) === done) lastInLine.delete(conversationId);
  }
}
