/**
 * A typed tag as magnozy-be keeps it: accents and marks in one Unicode form (NFC, so a
 * "café" pasted as e + accent is the "café" typed — Round 5 bug 9), a comma read as a space, every run of
 * white space one space (`sale  2026` → `sale 2026`, contract C4, bug 56),
 * trimmed, lower-cased — so "Sale,  2026" and "sale 2026" are the same tag.
 */
export function normalizeTag(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/,/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 50);
}
