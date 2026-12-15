/*
 * The trigger list on its own: `automations.search.ts` validates `?trigger_type=` against it,
 * and that module is on the first paint (routeTree's `validateSearch`). Reading it from
 * `automation-contracts.ts` brought every automation schema into the entry chunk.
 */

/** The 16 ways to start (magnozy-be `AUTOMATION_TRIGGER_TYPES`). */
export const TRIGGER_TYPES = [
  'comment',
  'live_comment',
  'story_reply',
  'story_mention',
  'story_repost',
  'mention',
  'dm_keyword',
  'first_message',
  'shared_post',
  'starter_question',
  'ref_link',
  'default_reply',
  'ad_comment',
  'ad_message',
  'tag_added',
  'tag_removed',
] as const;
/** One of the automation trigger types magnozy-be supports. */
export type TriggerType = (typeof TRIGGER_TYPES)[number];
