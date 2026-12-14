/**
 * The last input's kind on `<html data-input>` — `keyboard` or `pointer` — so
 * the focus ring stays a keyboard-only mark (prototype "34. a mouse-opened
 * dropdown marks its choice with the tint and check, not the keyboard ring").
 * A browser keeps `:focus-visible` on an element that a closing popover or
 * menu focuses by script once any key was pressed before; `index.css` drops
 * the ring while the last input was a pointer. A key that moves focus (Tab, an
 * arrow) marks `keyboard` before the focus moves, so a keyboard user always
 * sees the ring. Installed once, on first import.
 */

/** The keys that are input but not navigation: they never bring the ring back. */
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);

let installed = false;

/** Track the last input's kind on the root element (idempotent; no-op without a DOM). */
export function installFocusModality(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  const root = document.documentElement;
  document.addEventListener(
    'keydown',
    (event) => {
      if (!MODIFIER_KEYS.has(event.key)) root.dataset.input = 'keyboard';
    },
    true,
  );
  document.addEventListener(
    'pointerdown',
    () => {
      root.dataset.input = 'pointer';
    },
    true,
  );
}
