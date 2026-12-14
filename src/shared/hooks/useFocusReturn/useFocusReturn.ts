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

/**
 * Who to hand focus back to: the element itself — or, inside a layer that names its opener
 * (`data-return-focus-to="<id>"`, a `ResponsivePopover menu`, which closes as its item opens
 * the overlay and takes the item with it), that opener.
 */
function returnTargetOf(active: HTMLElement): HTMLElement {
  const openerId = active
    .closest<HTMLElement>('[data-return-focus-to]')
    ?.getAttribute('data-return-focus-to');
  const opener = openerId ? document.getElementById(openerId) : null;
  return opener ?? active;
}

/** How long a menu's pick stands in for the opener of the overlay it opens. */
const MENU_PICK_WINDOW_MS = 1000;
let menuPick: { opener: HTMLElement; at: number } | null = null;

/**
 * A menu item was picked: an overlay that opens in the next moment hands focus back to
 * `opener` (the menu's button). On a phone the menu is a sheet that closes before the
 * overlay opens, so focus is on `<body>` by then and the item is gone.
 */
export function rememberMenuOpener(opener: HTMLElement | null): void {
  menuPick = opener ? { opener, at: Date.now() } : null;
}

function recentMenuOpener(): HTMLElement | null {
  if (!menuPick || Date.now() - menuPick.at > MENU_PICK_WINDOW_MS) return null;
  return menuPick.opener;
}

/** The two focus hooks a Radix overlay content (dialog, sheet, drawer) takes. */
export interface OverlayAutoFocusHandlers {
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

/**
 * Focus returns to the opener of a Radix overlay that has no Radix trigger —
 * one opened from the URL (`…/create`, `…/$id`) or from state. Radix hands focus
 * back only to its own trigger, so without one focus fell to `<body>` on close.
 * Wraps the content's own handlers: what had focus when the overlay opened is
 * remembered, and focused again on close unless the caller's handler already
 * placed focus (`preventDefault`) or the opener left the page. Opened from a
 * menu item, focus goes back to the menu's button.
 */
export function useOverlayOpenerReturn({
  onOpenAutoFocus,
  onCloseAutoFocus,
}: OverlayAutoFocusHandlers): Required<OverlayAutoFocusHandlers> {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: (event) => {
      const active = document.activeElement;
      opener.current =
        active instanceof HTMLElement && active !== document.body
          ? returnTargetOf(active)
          : recentMenuOpener();
      onOpenAutoFocus?.(event);
    },
    onCloseAutoFocus: (event) => {
      onCloseAutoFocus?.(event);
      const target = opener.current;
      opener.current = null;
      if (event.defaultPrevented || !target?.isConnected) return;
      event.preventDefault();
      target.focus({ preventScroll: true });
    },
  };
}
