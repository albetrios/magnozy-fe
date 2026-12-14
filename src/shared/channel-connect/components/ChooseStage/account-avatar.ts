/** Avatar tints, picked by the handle so each account keeps its colour. */
const AVATAR_TINTS = [
  'bg-tone-lavender text-tone-lavender-foreground',
  'bg-tone-sky text-tone-sky-foreground',
  'bg-tone-mint text-tone-mint-foreground',
  'bg-tone-blush text-tone-blush-foreground',
  'bg-tone-butter text-tone-butter-foreground',
] as const;

/** Pure: a handle's two initials (`@nora.shop` → `NS`). */
export function initialsOf(handle: string): string {
  const parts = handle
    .replace(/^@/, '')
    .split(/[._\-\s]+/)
    .filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const second = parts.length > 1 ? (parts[1]?.[0] ?? '') : (parts[0]?.[1] ?? '');
  return `${first}${second}`.toUpperCase();
}

/** Pure: the avatar tint of a handle. */
export function avatarTintOf(handle: string): string {
  let sum = 0;
  for (const char of handle) sum += char.codePointAt(0) ?? 0;
  return AVATAR_TINTS[sum % AVATAR_TINTS.length] ?? AVATAR_TINTS[0];
}
