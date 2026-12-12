/**
 * sign-in.md's address check, `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`, without a
 * backtracking regex: no whitespace, one `@` with text on both sides, and a dot
 * inside the domain with at least two characters after it.
 */
export function looksLikeEmail(value: string): boolean {
  if (/\s/.test(value)) return false;
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  const [local = '', domain = ''] = parts;
  const dot = domain.indexOf('.', 1);
  return local.length > 0 && dot > 0 && dot <= domain.length - 3;
}
