import { getAccessToken } from '@/shared/auth/token.ts';

/**
 * Writes the member already pressed Send on that live in this tab only — replies waiting in a chat's
 * line (Round 3 bug 12). Leaving the page asks first, and a workspace switch gives them a moment to
 * go out under the workspace they were written in ({@link settleUnsentWork}).
 */
const unsent = new Set<Promise<unknown>>();

/**
 * The browser's own "leave this page?" question. Not after a sign-out, here or in another tab: the
 * session is over (its token is gone), and nothing may keep its screen up.
 */
function askBeforeLeaving(event: BeforeUnloadEvent): void {
  if (getAccessToken() !== null) event.preventDefault();
}

/** Keeps `sending` in mind until it settles: closing or reloading the tab asks first meanwhile. */
export function guardUnsentWork(sending: Promise<unknown>): void {
  if (unsent.size === 0) window.addEventListener('beforeunload', askBeforeLeaving);
  unsent.add(sending);
  const settle = () => {
    unsent.delete(sending);
    if (unsent.size === 0) window.removeEventListener('beforeunload', askBeforeLeaving);
  };
  sending.then(settle, settle);
}

/** Waits for the unsent work to settle, also what is added meanwhile, `atMostMs` at the longest. */
export async function settleUnsentWork(atMostMs: number): Promise<void> {
  if (unsent.size === 0) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let isOver = false;
  const over = new Promise<void>((resolve) => {
    timer = setTimeout(() => {
      isOver = true;
      resolve();
    }, atMostMs);
  });
  while (unsent.size > 0 && !isOver) {
    await Promise.race([Promise.allSettled(unsent), over]);
  }
  clearTimeout(timer);
}
