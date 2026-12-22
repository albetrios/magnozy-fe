import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES, type ToneClasses } from '@/shared/app/app-tones.ts';
import {
  ArrowRight,
  BrushCleaning,
  Camera,
  Compass,
  Hash,
  Heart,
  ImageIcon,
  Mail,
  Megaphone,
  MessageCircle,
  Radio,
  Rows,
  Tag,
  Target,
  UserPlus,
  Users,
} from '@/shared/icons/index.ts';

import type { TriggerType } from './automation-contracts.ts';

type Icon = typeof ImageIcon;

/** The picker's places, in tab order — keys 1–7 (new-automation.md › Places). */
export const PLACES = [
  'post',
  'collabs',
  'stories',
  'live',
  'ad',
  'dms',
  'other',
] as const;
/** One of the start picker's places (post, collabs, stories, live, ad, DMs, other). */
export type Place = (typeof PLACES)[number];

/** Each place's sticker (the prototype's hex → design tones). */
export const PLACE_LOOK: Record<Place, { icon: Icon; tone: Tone }> = {
  post: { icon: ImageIcon, tone: 'lavender' },
  collabs: { icon: Users, tone: 'sky' },
  stories: { icon: Camera, tone: 'blush' },
  live: { icon: Radio, tone: 'butter' },
  ad: { icon: Target, tone: 'peach' },
  dms: { icon: Mail, tone: 'mint' },
  other: { icon: Tag, tone: 'plum' },
};

/** The fills a place's sticker and picked tab paint with. */
export type PlaceFill = Pick<ToneClasses, 'bg' | 'active'>;

/**
 * "Other" is the prototype's lilac-grey (#E4DDF7), a pastel no tag tone carries: it has its
 * own token (`tone-lilac`) so the plum tag colour stays as it is.
 */
const PLACE_FILL_OVERRIDE: Partial<Record<Place, PlaceFill>> = {
  other: { bg: 'bg-tone-lilac', active: 'data-[selected=true]:bg-tone-lilac/55' },
};

/** Pure: the fills of a place's sticker — its tone's, or the place's own pastel. */
export function placeFill(place: Place): PlaceFill {
  return PLACE_FILL_OVERRIDE[place] ?? TONE_CLASSES[PLACE_LOOK[place].tone];
}

/** Places that show a note under their header. */
export const PLACES_WITH_NOTE = [
  'collabs',
  'live',
  'ad',
] as const satisfies readonly Place[];

/** The steps a fresh draft starts with (new-automation.md › What picking a row does). */
export interface StartSeed {
  trigger: TriggerType;
  /** "Ask them to follow" starts on. */
  follow: boolean;
  /** "Ask for their email" starts on. */
  email: boolean;
  /**
   * "Say hello first" (the opening message with its button) starts on. On a start without that
   * step it only waits for a "Change" to one that has it: nothing saves or sends it
   * (`hasHelloStep`, bug 35).
   */
  hello: boolean;
  /** Answers any message (no trigger words). */
  answersAnything: boolean;
  /** Prefilled starter questions (keys in the builder namespace's `seed` copy). */
  starterQuestions: boolean;
}

/** One row of the picker. */
export interface StartOption {
  id: string;
  place: Place;
  kind: 'recipe' | 'scratch';
  icon: Icon;
  /** A recipe's own sticker colour (the prototype's recipe data); rows without one take the place's. */
  tone?: Tone;
  seed: StartSeed;
  /** The "Most used" badge. */
  top?: boolean;
}

const KEYWORD_TRIGGERS: readonly TriggerType[] = [
  'comment',
  'mention',
  'live_comment',
  'story_reply',
  'ad_comment',
  'dm_keyword',
];
const DM_TRIGGERS: readonly TriggerType[] = [
  'dm_keyword',
  'first_message',
  'shared_post',
  'starter_question',
  'ref_link',
  'default_reply',
];
/** Welcome, fallback and tag starts open without "Say hello first". */
const NO_HELLO: readonly TriggerType[] = [
  'first_message',
  'default_reply',
  'tag_added',
  'tag_removed',
];

/** Pure: the seed of a from-scratch row — follow on outside DMs, hello unless a welcome/tag. */
export function scratchSeed(trigger: TriggerType): StartSeed {
  return {
    trigger,
    follow: !(DM_TRIGGERS.includes(trigger) || trigger.startsWith('tag_')),
    email: false,
    hello: !NO_HELLO.includes(trigger),
    answersAnything: !KEYWORD_TRIGGERS.includes(trigger),
    starterQuestions: trigger === 'starter_question',
  };
}

const recipe = (trigger: TriggerType, over: Partial<StartSeed>): StartSeed => ({
  ...scratchSeed(trigger),
  follow: false,
  ...over,
});

const scratch = (
  id: string,
  place: Place,
  trigger: TriggerType,
  icon: Icon,
): StartOption => ({
  id,
  place,
  kind: 'scratch',
  icon,
  seed: scratchSeed(trigger),
});

/**
 * Every way to start, in the sheet's order. "New follower" is left out: magnozy-be has no
 * such trigger type (D11, hidden this launch; requested in D33). The collab row starts a
 * comment automation — magnozy-be has no collab trigger, and collab posts you own work like
 * any post (note.collabs).
 */
export const START_OPTIONS: readonly StartOption[] = [
  {
    id: 'recipe-link',
    place: 'post',
    kind: 'recipe',
    icon: Megaphone,
    top: true,
    seed: recipe('comment', {}),
  },
  {
    id: 'recipe-follow',
    place: 'post',
    kind: 'recipe',
    icon: UserPlus,
    tone: 'mint',
    seed: recipe('comment', { follow: true }),
  },
  {
    id: 'recipe-email',
    place: 'post',
    kind: 'recipe',
    icon: Mail,
    tone: 'butter',
    seed: recipe('comment', { email: true }),
  },
  scratch('comment', 'post', 'comment', ImageIcon),
  scratch('mention', 'post', 'mention', Hash),
  scratch('collab', 'collabs', 'comment', Users),
  {
    id: 'recipe-story',
    place: 'stories',
    kind: 'recipe',
    icon: Camera,
    seed: recipe('story_reply', {}),
  },
  scratch('story_reply', 'stories', 'story_reply', Camera),
  scratch('story_mention', 'stories', 'story_mention', Heart),
  scratch('story_repost', 'stories', 'story_repost', ArrowRight),
  scratch('live_comment', 'live', 'live_comment', Radio),
  scratch('ad_comment', 'ad', 'ad_comment', Target),
  scratch('ad_message', 'ad', 'ad_message', Megaphone),
  scratch('dm_keyword', 'dms', 'dm_keyword', Mail),
  scratch('first_message', 'dms', 'first_message', MessageCircle),
  scratch('shared_post', 'dms', 'shared_post', ArrowRight),
  scratch('starter_question', 'dms', 'starter_question', Rows),
  scratch('ref_link', 'dms', 'ref_link', Compass),
  scratch('default_reply', 'dms', 'default_reply', BrushCleaning),
  scratch('tag_added', 'other', 'tag_added', Tag),
  scratch('tag_removed', 'other', 'tag_removed', Tag),
];

/**
 * Ways to start magnozy-be refuses to put live until Meta approves them
 * (`feature_not_offered`). The website's copy of magnozy-be's
 * `APP_UNTESTED_META_TRIGGER_TYPES` (`instagram-sending.constants.ts`): change both together
 * (bug 49).
 */
const UNTESTED_START_TRIGGERS: readonly TriggerType[] = ['mention'];

/** Pure: whether a way to start is still waiting on Meta's approval (bug 49). */
export function isUntestedTrigger(trigger: TriggerType): boolean {
  return UNTESTED_START_TRIGGERS.includes(trigger);
}

/**
 * Pure: the option behind a `?start=` id, or `null` for an unknown one — or for one still
 * waiting on Meta, so a `?start=mention` link opens the default draft (bug 49).
 */
export function startOptionOf(id: string | undefined): StartOption | null {
  const option = START_OPTIONS.find((candidate) => candidate.id === id) ?? null;
  return option && !isUntestedTrigger(option.seed.trigger) ? option : null;
}

/** Pure: the place a trigger opens on in switch mode. */
export function placeOfTrigger(trigger: TriggerType): Place {
  return (
    START_OPTIONS.find(
      (option) => option.kind === 'scratch' && option.seed.trigger === trigger,
    )?.place ?? 'post'
  );
}
