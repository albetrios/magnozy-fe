import { useCallback, useSyncExternalStore } from 'react';

/** The launch's markup breakpoints (CSS px), for the few places markup — not just layout — changes. */
export const MEDIA_QUERIES = {
  /** ≥ 640: a centred dialog; below it the dialog is a bottom sheet (legal, connect). */
  dialog: '(min-width: 40rem)',
  /** ≥ 768: the right drawer, top nav and popovers; below it sheets and the dock. */
  desktop: '(min-width: 48rem)',
  /** ≥ 900: the shell's grid header and the auth brand panel. */
  wide: '(min-width: 56.25rem)',
} as const;

function read(query: string, fallback: boolean): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return fallback;
  }
  return window.matchMedia(query).matches;
}

/**
 * Whether a media query matches now, kept live. Layout itself switches with
 * Tailwind variants; reach for this only where the MARKUP changes — a popover
 * that becomes a bottom sheet, a drawer that becomes a phone sheet. Without
 * `matchMedia` (SSR, an old test env) it reports `fallback` (desktop: true).
 */
export function useMediaQuery(query: string, fallback = true): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return () => {};
      }
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => read(query, fallback),
    () => fallback,
  );
}
