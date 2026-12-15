import type { AlsoStartFrom } from '../../edit.contracts.ts';

/**
 * The other ways in each start allows (magnozy-be `AUTOMATION_ALSO_START_FROM_BY_TRIGGER_TYPE`,
 * checked at go-live): a comment also from a story reply and a DM, and a story reply and a DM
 * keyword from each other.
 */
const MORE_WAYS: Readonly<Record<string, readonly AlsoStartFrom[]>> = {
  comment: ['story_reply', 'dm'],
  story_reply: ['dm'],
  dm_keyword: ['story_reply'],
};

/** The extra starts a trigger offers under "Also start from" — none for the other triggers. */
export function moreWaysFor(trigger: string): readonly AlsoStartFrom[] {
  return MORE_WAYS[trigger] ?? [];
}

/** The trigger an extra start reads as (its chip label and test id): a `dm` is a DM keyword. */
export function wayTrigger(way: AlsoStartFrom): 'story_reply' | 'dm_keyword' {
  return way === 'dm' ? 'dm_keyword' : way;
}

/** The chosen extra starts the trigger still allows — a changed start drops the others. */
export function alsoStartFor(
  trigger: string,
  chosen: readonly AlsoStartFrom[],
): AlsoStartFrom[] {
  const allowed = moreWaysFor(trigger);
  return chosen.filter((way) => allowed.includes(way));
}
