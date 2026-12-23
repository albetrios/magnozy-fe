import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * The type scale's named steps beyond Tailwind's own (`src/index.css`
 * `@theme inline`). tailwind-merge only knows Tailwind's sizes; unregistered,
 * `text-body` reads as a COLOUR and a later `text-muted-foreground` silently
 * deletes it, so the text falls back to 16px.
 */
export const TEXT_STEPS = [
  'tiny',
  'micro',
  'caption',
  'detail',
  'body',
  'field',
  'title',
  'greeting',
  'stat',
  'display',
] as const;

/**
 * The theme's animations (`--animate-*` in `src/index.css`) plus tw-animate's
 * `in` / `out`, so an explicit `data-[state=open]:animate-dropdown-in` REPLACES a
 * primitive's default `data-[state=open]:animate-in` instead of racing it on
 * stylesheet order.
 */
export const ANIMATIONS = [
  'in',
  'out',
  'accordion-down',
  'accordion-up',
  'backdrop-in',
  'bob',
  'bulk-in',
  'caret-blink',
  'confetti-fall',
  'confetti-still',
  'dialog-pop',
  'drawer-in',
  'drawer-slide',
  'dropdown-in',
  'dropdown-up',
  'fade',
  'fade-in',
  'fade-in-up',
  'legal-pop',
  'menu-pop',
  'notice-in',
  'otp-shake',
  'phone-sheet-slide',
  'phone-sheet-slide-vaul',
  'pop-in',
  'reveal',
  'rise',
  'sheet-slide',
  'sheet-slide-vaul',
  'sheet-up',
  'sheet-up-vaul',
  'shimmer',
  'toast-drop',
] as const;

const twMerge = extendTailwindMerge({
  extend: {
    theme: { text: [...TEXT_STEPS], animate: [...ANIMATIONS] },
    // The layer order's names (`z-overlay`; `--z-index-*` in `src/index.css`), any of them:
    // unknown, one would stay beside a caller's own z-index and race it on stylesheet order.
    classGroups: { z: [{ z: [(name: string) => /^[a-z-]+$/.test(name)] }] },
  },
});

/** Joins conditional class names and resolves conflicting Tailwind utilities, including the app's custom text, animation and layer steps. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
