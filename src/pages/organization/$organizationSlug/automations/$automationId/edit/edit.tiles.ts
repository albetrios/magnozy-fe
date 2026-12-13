/**
 * The soft two-tone gradients of the post tiles, the picked post's media and the phone inbox's
 * avatars — the prototype's `TILE_GRADS` (H:5019: violet, pink→orange, blue→cyan, green→mint,
 * orange→coral, violet→pink, teal→blue, pink→violet), each end a saturated token lifted toward
 * the background so the pair reads pastel, not flat. Use with `bg-linear-to-br`.
 */
const TILE_GRADIENTS = [
  'from-[color-mix(in_oklch,var(--color-link-hover)_72%,var(--color-background))] to-[color-mix(in_oklch,var(--color-mark-messenger)_70%,var(--color-background))]',
  'from-[color-mix(in_oklch,var(--color-count-unread)_88%,var(--color-background))] to-[color-mix(in_oklch,var(--color-warning)_75%,var(--color-background))]',
  'from-[color-mix(in_oklch,var(--color-mark-facebook)_72%,var(--color-background))] to-[color-mix(in_oklch,var(--color-info)_62%,var(--color-background))]',
  'from-[color-mix(in_oklch,var(--color-success)_92%,var(--color-background))] to-[color-mix(in_oklch,var(--color-switch-on)_55%,var(--color-background))]',
  'from-[color-mix(in_oklch,var(--color-warning)_70%,var(--color-background))] to-[color-mix(in_oklch,var(--color-now-indicator)_72%,var(--color-background))]',
  'from-[color-mix(in_oklch,var(--color-mark-messenger)_70%,var(--color-background))] to-[color-mix(in_oklch,var(--color-mark-instagram)_78%,var(--color-background))]',
  'from-[color-mix(in_oklch,color-mix(in_oklch,var(--color-success),var(--color-info))_78%,var(--color-background))] to-[color-mix(in_oklch,var(--color-mark-facebook)_72%,var(--color-background))]',
  'from-[color-mix(in_oklch,var(--color-count-unread)_72%,var(--color-background))] to-[color-mix(in_oklch,var(--color-mark-messenger)_70%,var(--color-background))]',
] as const;

/** Pure: the gradient of the tile at `index` (the list repeats). */
export function tileGradient(index: number): string {
  return TILE_GRADIENTS[index % TILE_GRADIENTS.length] ?? TILE_GRADIENTS[0];
}

/** The commenter's own avatar — warm yellow → peach (`#f6d365 → #fda085`). */
export const COMMENTER_GRADIENT = 'from-status-paused to-tone-peach-dot';

/**
 * The prototype's "this is what the section in view drives" mark (H:826): a dashed purple frame
 * just outside the element, over a faint purple wash. The element needs `relative`.
 */
export const PREVIEW_FOCUS_MARK =
  'after:pointer-events-none after:absolute after:-inset-x-1.5 after:-inset-y-1.25 after:rounded-2xl after:border-[1.5px] after:border-dashed after:border-link-hover after:bg-link-hover/7';
