/**
 * Where focus lands when a dialog or sheet opens, as the design's focus manager
 * places it (prototype `fwFocusMgr` → `initial`): an element the surface marks
 * `data-autofocus`; else its first text field when the pointer is fine (a phone
 * keyboard would cover the sheet); else its primary action; else the surface
 * itself, which draws no ring. Radix's own default is the first focusable
 * element — usually the × — which the design never focuses.
 */

const FIELD_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([type="file"]):not([readonly]):not([disabled]), textarea:not([readonly]):not([disabled]), select:not([disabled])';

const PRIMARY_SELECTOR =
  '[data-slot="button"]:is([data-variant="default"], [data-variant="destructive"]):not([disabled])';

/** Whether an element is shown: not hidden, nor inside an `aria-hidden` or `inert` subtree. */
function shown(element: Element): boolean {
  return !element.closest('[hidden], [aria-hidden="true"], [inert]');
}

/** Whether the main pointer is precise (mouse, trackpad); true where it cannot be told. */
function finePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function')
    return true;
  return window.matchMedia('(pointer: fine)').matches;
}

/** The element the design focuses first inside `surface`. */
export function designInitialFocus(surface: HTMLElement): HTMLElement {
  const marked = surface.querySelector<HTMLElement>('[data-autofocus]');
  if (marked && shown(marked)) return marked;
  if (finePointer()) {
    const field = Array.from(surface.querySelectorAll<HTMLElement>(FIELD_SELECTOR)).find(
      shown,
    );
    if (field) return field;
  }
  const primary = Array.from(
    surface.querySelectorAll<HTMLElement>(PRIMARY_SELECTOR),
  ).find(shown);
  return primary ?? surface;
}

/**
 * A Radix `onOpenAutoFocus` handler that focuses {@link designInitialFocus}
 * instead of the first focusable element.
 */
export function focusDesignInitial(event: Event): void {
  const surface = event.currentTarget;
  if (!(surface instanceof HTMLElement)) return;
  event.preventDefault();
  const target = designInitialFocus(surface);
  if (target === surface && !surface.hasAttribute('tabindex')) {
    surface.setAttribute('tabindex', '-1');
  }
  target.focus({ preventScroll: true });
}
