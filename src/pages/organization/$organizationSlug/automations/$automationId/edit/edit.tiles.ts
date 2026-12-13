/**
 * The two-tone gradients of the post tiles, the picked post's media and the phone inbox's
 * avatars — the prototype's `TILE_GRADS` (H:5019), value for value, as the `tile-*` tokens in
 * `index.css` (mock Instagram media; a step deeper in dark). Use with `bg-linear-to-br`.
 */
const TILE_GRADIENTS = [
  'from-tile-violet to-tile-orchid',
  'from-tile-pink to-tile-tangerine',
  'from-tile-cornflower to-tile-cyan',
  'from-tile-jade to-tile-mint',
  'from-tile-apricot to-tile-coral',
  'from-tile-amethyst to-tile-rose',
  'from-tile-teal to-tile-cornflower',
  'from-tile-bubblegum to-tile-orchid',
] as const;

/** Pure: the gradient of the tile at `index` (the list repeats). */
export function tileGradient(index: number): string {
  return TILE_GRADIENTS[index % TILE_GRADIENTS.length] ?? TILE_GRADIENTS[0];
}

/** The commenter's own avatar — warm yellow → peach (`#f6d365 → #fda085`). */
export const COMMENTER_GRADIENT = 'from-status-paused to-tone-peach-dot';

/** The mock inbox's Instagram blue (`instagram-blue`): the Requests link and the unread dot. */
export const INSTAGRAM_BLUE_TEXT = 'text-instagram-blue';
export const INSTAGRAM_BLUE_DOT = 'bg-instagram-blue';

/**
 * The prototype's "this is what the section in view drives" mark (H:826): a dashed purple frame
 * just outside the element, over a faint purple wash. The element needs `relative`.
 */
export const PREVIEW_FOCUS_MARK =
  'after:pointer-events-none after:absolute after:-inset-x-1.5 after:-inset-y-1.25 after:rounded-2xl after:border-[1.5px] after:border-dashed after:border-link-hover after:bg-link-hover/7';
