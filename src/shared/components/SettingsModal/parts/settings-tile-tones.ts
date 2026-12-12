/** The five pastel tiles, in the drop's palette order (H:7515 PAL). */
export const SETTINGS_TILE_TONES = [
  'bg-tone-lavender text-tone-lavender-foreground',
  'bg-tone-blush text-tone-blush-foreground',
  'bg-tone-mint text-tone-mint-foreground',
  'bg-tone-butter text-tone-butter-foreground',
  'bg-tone-sky text-tone-sky-foreground',
] as const;

/** A tile tone by index, wrapping. */
export function settingsTileTone(index: number): string {
  return (
    SETTINGS_TILE_TONES[index % SETTINGS_TILE_TONES.length] ?? SETTINGS_TILE_TONES[0]
  );
}
