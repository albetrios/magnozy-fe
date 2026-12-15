/** The first-name token magnozy-be fills in when it sends (the prototype's `{name}`). */
const NAME_TOKEN = '{name}';

/**
 * Pure: the text with their name added (the prototype's addName) — after a leading
 * "Hey / Hi / Hello" (dropping "there"), else in front; `null` when it is already there.
 */
export function withTheirName(text: string): string | null {
  if (text.includes(NAME_TOKEN)) return null;
  const greeting = /^(hey|hi|hello)\b( there)?/i;
  if (greeting.test(text)) {
    return text.replace(
      greeting,
      (match) => `${match.split(' ')[0] ?? ''} ${NAME_TOKEN}`,
    );
  }
  return `${NAME_TOKEN}, ${text}`;
}
