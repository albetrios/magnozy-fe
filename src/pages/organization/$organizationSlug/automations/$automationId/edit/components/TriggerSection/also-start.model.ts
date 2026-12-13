/** The other ways in the prototype offers per start (comment → story reply and DM, and back). */
const MORE_WAYS: Readonly<Record<string, readonly string[]>> = {
  comment: ['story_reply', 'dm_keyword'],
  story_reply: ['dm_keyword'],
  dm_keyword: ['story_reply'],
};

/** The extra starts a trigger offers under "Also start from" — none for the other triggers. */
export function moreWaysFor(trigger: string): readonly string[] {
  return MORE_WAYS[trigger] ?? [];
}
