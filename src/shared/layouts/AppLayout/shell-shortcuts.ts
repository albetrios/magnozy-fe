import { useEffect, useEffectEvent } from 'react';

import { isEditableTarget } from '@/lib/editable-focus.ts';
import { insideOverlay } from '@/shared/components/DataTable/useTableSelection.ts';

/** The parts of a key press the shortcuts read. */
type ShortcutKey = Pick<
  KeyboardEvent,
  'key' | 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey' | 'defaultPrevented'
>;

/** A modal surface is up — the command menu, a confirm, a dialog, a sheet. */
const MODAL_SELECTOR = '[aria-modal="true"], [role="alertdialog"]';

/**
 * The shell's number keys (D25): 1–4 open the four nav items, in nav order.
 * G is retired (there is no All sections). Not with ⌘, Ctrl, Alt or Shift
 * held, and not once another handler has taken the key. The index, or `null`
 * when the key is not one of them or names an item the nav does not have.
 */
export function navShortcut(event: ShortcutKey, itemCount: number): number | null {
  if (
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey
  ) {
    return null;
  }
  if (!/^[1-4]$/.test(event.key)) return null;
  const index = Number(event.key) - 1;
  return index < itemCount ? index : null;
}

/**
 * Whether a key press belongs to something else: typing in a field, a modal
 * surface being up (a sheet keeps its own keys — new-automation's 1–7), or a
 * key that went to an open drawer, dialog, menu or list (`insideOverlay`).
 */
function belongsElsewhere(event: KeyboardEvent): boolean {
  const { target } = event;
  if (isEditableTarget(target) || document.querySelector(MODAL_SELECTOR)) return true;
  return insideOverlay(target);
}

/**
 * Listens for {@link navShortcut} on the document while the shell is mounted
 * — outside text fields and outside every open surface, so a switch cannot
 * slip out from under a sheet and its draft. `?` (the shortcuts list) and
 * ⌘K stay with their own handlers.
 */
export function useNavShortcuts({
  itemCount,
  onOpen,
}: {
  itemCount: number;
  onOpen: (index: number) => void;
}) {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    if (belongsElsewhere(event)) return;
    const index = navShortcut(event, itemCount);
    if (index === null) return;
    event.preventDefault();
    onOpen(index);
  });
  useEffect(() => {
    const down = (event: KeyboardEvent) => handle(event);
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);
}
