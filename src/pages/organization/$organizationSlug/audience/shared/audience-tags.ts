/**
 * A typed tag as magnozy-be keeps it: a comma read as a space, every run of
 * white space one space (`sale  2026` → `sale 2026`, contract C4), trimmed,
 * lower-cased.
 */
export function normalizeTag(raw: string): string {
  return raw.replace(/,/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 50);
}
