/**
 * "Try it" — a copy of magnozy-be's keyword matching (`automation-run-matching.util.ts`
 * `matchAutomationKeyword`, AU17, AU2, AU3) so the builder answers what the live engine will.
 * Keep the two in step: a looser copy here said "Match" for a typo the server never starts on
 * (Round 2 #17 — "deel" for `deal`).
 */

/** The shortest keyword word that may match with one wrong letter (magnozy-be D39, D60 — AU17). */
export const CLOSE_MATCH_MIN_LETTERS = 5;

/** The emoji variation selector (U+FE0F): ❤ and ❤️ are one symbol, with and without it. */
const EMOJI_VARIATION_SELECTOR = /\uFE0F/gu;

/** `exact` trims these from a word keyword's and a text's ends: space, punctuation, symbols, invisibles. */
const EXACT_EDGE_CHARACTER = /^[\s\p{P}\p{S}\p{Default_Ignorable_Code_Point}]$/u;

/** `exact` trims these from a symbol keyword's ends — never the emoji the keyword is made of. */
const EXACT_PUNCTUATION_EDGE_CHARACTER = /^[\s\p{P}\p{Default_Ignorable_Code_Point}]$/u;

/** Pure: a text as every mode reads it — lower case, Unicode NFC, no U+FE0F. */
function foldForMatch(text: string): string {
  return text.toLowerCase().normalize('NFC').replace(EMOJI_VARIATION_SELECTOR, '');
}

/** Pure: the words of a folded text — runs of letters, marks and digits (any script). */
function wordsOf(foldedText: string): string[] {
  return foldedText.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

/** Pure: at most one letter changed, added or missing (edit distance ≤ 1), by code point. */
function isOneLetterApart(left: string, right: string): boolean {
  const leftLetters = [...left];
  const rightLetters = [...right];
  if (Math.abs(leftLetters.length - rightLetters.length) > 1) return false;
  let leftIndex = 0;
  let rightIndex = 0;
  let differences = 0;
  while (leftIndex < leftLetters.length && rightIndex < rightLetters.length) {
    if (leftLetters[leftIndex] === rightLetters[rightIndex]) {
      leftIndex += 1;
      rightIndex += 1;
      continue;
    }
    differences += 1;
    if (differences > 1) return false;
    if (leftLetters.length > rightLetters.length) leftIndex += 1;
    else if (rightLetters.length > leftLetters.length) rightIndex += 1;
    else {
      leftIndex += 1;
      rightIndex += 1;
    }
  }
  return (
    differences + (leftLetters.length - leftIndex) + (rightLetters.length - rightIndex) <=
    1
  );
}

/**
 * Pure: the keyword's words stand together and in order among the text's words, a word of
 * 5+ letters allowed one wrong letter, a shorter one only as written.
 */
function isCloseKeywordMatch(
  keywordWords: readonly string[],
  textWords: readonly string[],
) {
  if (keywordWords.length === 0) return false;
  for (let start = 0; start + keywordWords.length <= textWords.length; start += 1) {
    const matches = keywordWords.every((keywordWord, offset) => {
      const textWord = textWords[start + offset] ?? '';
      if (textWord === keywordWord) return true;
      return (
        [...keywordWord].length >= CLOSE_MATCH_MIN_LETTERS &&
        isOneLetterApart(keywordWord, textWord)
      );
    });
    if (matches) return true;
  }
  return false;
}

/** Pure: a folded text as `exact` reads it — inner white space one space, ends trimmed. */
const typedForExactMatch = (foldedText: string) =>
  foldedText.replace(/\s+/gu, ' ').trim();

/** Pure: a typed text with every `edge` character trimmed from both ends. */
function trimEdges(typedText: string, edge: RegExp): string {
  const characters = Array.from(typedText);
  let start = 0;
  let end = characters.length;
  while (start < end && edge.test(characters[start] ?? '')) start += 1;
  while (end > start && edge.test(characters[end - 1] ?? '')) end -= 1;
  return characters.slice(start, end).join('');
}

/** Pure: `exact` — the cleaned text equals the cleaned keyword ("  Price!! " is `price`). */
function isExactKeywordMatch(keyword: string, typedText: string): boolean {
  const typedKeyword = typedForExactMatch(foldForMatch(keyword));
  if (typedKeyword.length === 0) return false;
  for (const edge of [EXACT_EDGE_CHARACTER, EXACT_PUNCTUATION_EDGE_CHARACTER]) {
    const cleanedKeyword = trimEdges(typedKeyword, edge);
    if (cleanedKeyword.length > 0) return cleanedKeyword === trimEdges(typedText, edge);
  }
  return typedKeyword === typedText;
}

/**
 * Pure: the keyword a tried message would start the automation with — `null` when none.
 * `exact` — the whole message; `contains` — the message contains it; `similar` — contains,
 * else its words in order with one wrong letter in a word of 5+ letters. The first keyword
 * that matches as written wins over a close one, as on the server.
 */
export function tryMatch(
  text: string,
  keywords: readonly string[],
  mode: 'contains' | 'exact' | 'similar',
): string | null {
  if (!text.trim()) return null;
  const foldedText = foldForMatch(text);
  if (mode === 'exact') {
    const typedText = typedForExactMatch(foldedText);
    return keywords.find((keyword) => isExactKeywordMatch(keyword, typedText)) ?? null;
  }
  const contained = keywords.find((keyword) => {
    const foldedKeyword = foldForMatch(keyword);
    return foldedKeyword.length > 0 && foldedText.includes(foldedKeyword);
  });
  if (contained !== undefined) return contained;
  if (mode === 'contains') return null;
  const textWords = wordsOf(foldedText);
  return (
    keywords.find((keyword) =>
      isCloseKeywordMatch(wordsOf(foldForMatch(keyword)), textWords),
    ) ?? null
  );
}
