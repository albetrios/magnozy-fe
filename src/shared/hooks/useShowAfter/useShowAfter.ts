import { useEffect, useState } from 'react';

/**
 * How long a popup waits before drawing its loading skeleton (fix-design-ditto, BRIEF item 8):
 * data that comes back sooner never shows a skeleton at all.
 */
export const SKELETON_DELAY_MS = 200;

/**
 * Loaded content that replaces a loading skeleton inside the same popup fades in over 150ms
 * (none under reduced motion) — the frame around it never moves or re-opens.
 */
export const CONTENT_FADE_IN_CLASS =
  'animate-in fade-in-0 duration-150 motion-reduce:animate-none';

/**
 * True once `ms` have passed since mount — so a loading skeleton appears only when the wait is
 * long enough to notice, and a fast load goes straight from the empty frame to the content.
 */
export function useShowAfter(ms: number = SKELETON_DELAY_MS): boolean {
  const [shown, setShown] = useState(ms <= 0);
  useEffect(() => {
    if (ms <= 0) return;
    const timer = setTimeout(() => setShown(true), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return shown;
}
