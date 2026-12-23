/** The first-name token magnozy-be fills in when it sends (the prototype's `{name}`). */
export const NAME_TOKEN = '{name}';

/**
 * Pure: the text as she gets it — every `{name}` her name, as magnozy-be fills it in the public
 * reply, the messages and their buttons.
 */
export function fillTheirName(text: string, name: string): string {
  return text.replaceAll(NAME_TOKEN, () => name);
}
