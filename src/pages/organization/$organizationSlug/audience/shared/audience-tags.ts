/**
 * A typed tag as magnozy-be keeps it: a comma read as a space, every run of spaces squeezed to
 * one, trimmed, lower-cased — so "Sale,  2026" and "sale 2026" are the same tag.
 */
export function normalizeTag(raw: string): string {
  return raw.replace(/,/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 50);
}
