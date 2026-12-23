/** A chip as two are compared: any case, one Unicode form (an accent typed apart is the same). */
const comparedChip = (chip: string): string => chip.normalize('NFC').toLowerCase();

/** Pure: the list with `draft` added — trimmed, unique in any case and Unicode form, within `max` — or why not. */
export function addChip(
  list: readonly string[],
  draft: string,
  { max, lowercase = false }: { max: number; lowercase?: boolean },
): { next: string[] } | { refused: 'empty' | 'duplicate' | 'limit' } {
  const chip = lowercase ? draft.trim().toLowerCase() : draft.trim();
  if (!chip) return { refused: 'empty' };
  if (list.some((item) => comparedChip(item) === comparedChip(chip)))
    return { refused: 'duplicate' };
  if (list.length >= max) return { refused: 'limit' };
  return { next: [...list, chip] };
}

/** Pure: the list with every new suggestion added (case-blind unique), stopping at `max`. */
export function mergeChips(
  list: readonly string[],
  suggestions: readonly string[],
  max: number,
): string[] {
  let next = [...list];
  for (const suggestion of suggestions) {
    const result = addChip(next, suggestion, { max });
    if ('next' in result) next = result.next;
  }
  return next;
}

/** What ends a trigger word: a comma in any script we ship (`,` `،` `，` `、`) or a new line. */
const WORD_SEPARATOR = /[,\u060C\uFF0C\u3001\r\n]+/u;

/** The list after {@link addWords}, and what could not be added. */
export interface AddedWords {
  next: string[];
  /** The pieces not added (too long, or over the limit), for the box to keep. */
  left: string;
  /** Why something was not added; a repeat counts only when nothing new came with it. */
  refused: 'tooLong' | 'limit' | 'duplicate' | null;
}

/** Pure: the list with every comma-separated word of `typed` added, each as {@link addChip} does. */
export function addWords(
  list: readonly string[],
  typed: string,
  { max, maxLength }: { max: number; maxLength: number },
): AddedWords {
  let next = [...list];
  const left: string[] = [];
  const refused = new Set<AddedWords['refused']>();
  for (const piece of typed.split(WORD_SEPARATOR)) {
    const word = piece.trim();
    const result = addChip(next, word, { max });
    if ('refused' in result) {
      if (result.refused === 'empty') continue;
      refused.add(result.refused);
      if (result.refused === 'limit') left.push(word);
    } else if (word.length > maxLength) {
      refused.add('tooLong');
      left.push(word);
    } else next = result.next;
  }
  const isRepeat = refused.has('duplicate') && next.length === list.length;
  const reasons = ['tooLong', 'limit'] as const;
  return {
    next,
    left: left.join(', '),
    refused:
      reasons.find((reason) => refused.has(reason)) ?? (isRepeat ? 'duplicate' : null),
  };
}
