import type { KeyboardEvent } from 'react';

import { nextLabelMatch } from '@/shared/components/Picker/picker-rows.ts';

/** What counts as one of a menu's items. */
const MENU_ITEM_SELECTOR =
  '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]';

/** The words a person sees on an item — `aria-hidden` art (avatar initials, glyphs) left out. */
function shownText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (!(node instanceof HTMLElement)) return '';
  if (node.getAttribute('aria-hidden') === 'true' || node.classList.contains('sr-only'))
    return '';
  return Array.from(node.childNodes, shownText).join('');
}

/** The menu's items that take focus, in order: enabled, and this menu's own (not a nested one's). */
export function menuItems(menu: HTMLElement | null): HTMLElement[] {
  if (!menu) return [];
  return Array.from(menu.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR)).filter(
    (item) =>
      !item.matches(':disabled, [aria-disabled="true"]') &&
      item.closest('[role="menu"]') === menu,
  );
}

/** Focus the first item of the menu at or inside `root` (the menu opens on it). */
export function focusFirstMenuItem(root: HTMLElement | null): void {
  const menu = root?.matches('[role="menu"]')
    ? root
    : (root?.querySelector<HTMLElement>('[role="menu"]') ?? null);
  menuItems(menu)[0]?.focus();
}

function isTypeAheadKey(event: KeyboardEvent): boolean {
  return (
    event.key.length === 1 &&
    event.key !== ' ' &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  );
}

/**
 * A `role="menu"`'s keys (WAI-ARIA menu pattern, D78): ↓ / ↑ move to the next / previous item
 * and wrap, Home / End jump to the first / last, a letter moves to the next item that starts
 * with it, and Tab closes the menu (focus goes back to its button). Enter and Space are the
 * items' own (they are buttons); Esc is the popover's or the sheet's.
 */
export function handleMenuKey(
  event: KeyboardEvent<HTMLElement>,
  onClose: () => void,
): void {
  if (event.nativeEvent.isComposing) return;
  if (event.key === 'Tab') {
    event.preventDefault();
    onClose();
    return;
  }
  const items = menuItems(event.currentTarget);
  if (items.length === 0) return;
  const active = event.currentTarget.ownerDocument.activeElement;
  const at = items.findIndex((item) => item === active);
  const focusAt = (index: number) => {
    event.preventDefault();
    items[(index + items.length) % items.length]?.focus();
  };
  switch (event.key) {
    case 'ArrowDown':
      focusAt(at + 1);
      return;
    case 'ArrowUp':
      focusAt(at < 0 ? items.length - 1 : at - 1);
      return;
    case 'Home':
      focusAt(0);
      return;
    case 'End':
      focusAt(items.length - 1);
      return;
    default:
      break;
  }
  if (!isTypeAheadKey(event)) return;
  const match = nextLabelMatch(
    items.map((item) => shownText(item).trim()),
    at,
    event.key,
  );
  if (match >= 0) focusAt(match);
}
