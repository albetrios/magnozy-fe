/** Pure: words of a message, lower-cased, punctuation and emoji dropped. */
function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** Pure: edit distance ≤ 1 (one letter added, dropped or changed) — "close spellings". */
function isClose(word: string, keyword: string): boolean {
  if (word === keyword) return true;
  if (Math.abs(word.length - keyword.length) > 1 || keyword.length < 4) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < word.length && j < keyword.length) {
    if (word[i] === keyword[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (word.length > keyword.length) i += 1;
    else if (word.length < keyword.length) j += 1;
    else {
      i += 1;
      j += 1;
    }
  }
  return edits + (word.length - i) + (keyword.length - j) <= 1;
}

/**
 * Pure: the keyword a tried message would start the automation with — `null` when none. A
 * preview of magnozy-be's matching (contains / exact / similar); the server decides for real.
 */
export function tryMatch(
  text: string,
  keywords: readonly string[],
  mode: 'contains' | 'exact' | 'similar',
): string | null {
  const said = text.trim().toLowerCase();
  if (!said) return null;
  const words = wordsOf(said);
  for (const keyword of keywords) {
    const wanted = keyword.trim().toLowerCase();
    if (!wanted) continue;
    if (mode === 'exact' && said === wanted) return keyword;
    if (mode !== 'exact' && said.includes(wanted)) return keyword;
    if (mode === 'similar' && words.some((word) => isClose(word, wanted))) return keyword;
  }
  return null;
}
