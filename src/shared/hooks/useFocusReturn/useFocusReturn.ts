import { type RefObject, useEffect, useRef } from 'react';

/**
 * Focus returns to the opener when a surface closes (launch KICKOFF §3.5,
 * the prototype's `fwFocusMgr`). Radix overlays (dialog, sheet, popover,
 * menu) already do this; use it for a layer that is not one — a coach mark,
 * an inline panel, a swipe row's actions. While `open` is true it remembers
 * the element focused when the layer opened; when `open` turns false (or the
 * component unmounts) focus goes back there — unless the user has already
 * moved it somewhere else on the page (outside `scope`).
 */
export function useFocusReturn(
  open: boolean,
  scope?: RefObject<HTMLElement | null>,
): void {
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return undefined;
    opener.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const layer = scope?.current ?? null;
    return () => {
      const target = opener.current;
      opener.current = null;
      if (!target?.isConnected) return;
      const active = document.activeElement;
      const lostWithLayer =
        !active || active === document.body || (layer?.contains(active) ?? false);
      if (lostWithLayer) target.focus({ preventScroll: true });
    };
  }, [open, scope]);
}
