/** A typed tag as magnozy-be keeps it: trimmed, lower-cased, a comma read as a space. */
export function normalizeTag(raw: string): string {
  return raw.replace(/,/g, ' ').trim().toLowerCase().slice(0, 50);
}
