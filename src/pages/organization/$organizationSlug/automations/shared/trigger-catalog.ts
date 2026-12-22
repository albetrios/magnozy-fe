import type { Tone } from '@/shared/api/app/app-schema.ts';
import {
  ArrowRight,
  BrushCleaning,
  Camera,
  Compass,
  Hash,
  Heart,
  ImageIcon,
  type LucideIcon,
  Megaphone,
  MessageCircle,
  Radio,
  Rows,
  Send,
  Tag,
  Target,
} from '@/shared/icons/index.ts';

import type { TriggerType } from './automation-contracts.ts';

/**
 * Where a way to start lives — the picker's places and the list's sticker colours
 * (new-automation.md › Places; automations.md › Row anatomy).
 */
export type TriggerFamily = 'comments' | 'stories' | 'live' | 'ads' | 'dms' | 'tags';

/** The sticker tint of each family, as a design tone (the prototype's hex → tokens). */
const FAMILY_TONE: Record<TriggerFamily, Tone> = {
  comments: 'lavender',
  stories: 'blush',
  live: 'butter',
  ads: 'peach',
  dms: 'mint',
  tags: 'sky',
};

/** One way to start, as every automations screen draws it. */
export interface TriggerMeta {
  family: TriggerFamily;
  icon: LucideIcon;
  /** The prototype's own sticker tint where it differs from the family's (FW_SUBS `bg`). */
  tone?: Tone;
  /** The way to start reads keywords (its "Trigger words" section and keyword chips). */
  hasKeywords: boolean;
}

/** The 16 ways to start (magnozy-be `AUTOMATION_TRIGGER_TYPES`), with their family and icon. */
export const TRIGGER_META: Record<TriggerType, TriggerMeta> = {
  comment: { family: 'comments', icon: ImageIcon, hasKeywords: true },
  mention: { family: 'comments', icon: Hash, hasKeywords: true },
  live_comment: { family: 'live', icon: Radio, hasKeywords: true },
  story_reply: { family: 'stories', icon: Camera, hasKeywords: true },
  story_mention: { family: 'stories', icon: Heart, hasKeywords: false },
  story_repost: { family: 'stories', icon: ArrowRight, hasKeywords: false },
  ad_comment: { family: 'ads', icon: Target, hasKeywords: true },
  ad_message: { family: 'ads', icon: Megaphone, hasKeywords: false },
  dm_keyword: { family: 'dms', icon: Send, hasKeywords: true },
  first_message: { family: 'dms', icon: MessageCircle, hasKeywords: false },
  shared_post: { family: 'dms', icon: ArrowRight, hasKeywords: false },
  starter_question: { family: 'dms', icon: Rows, tone: 'lavender', hasKeywords: false },
  ref_link: { family: 'dms', icon: Compass, hasKeywords: false },
  // The prototype's broom (FW_SUBS.fallback) on a sky tile — Lucide's brush-cleaning, the barrel's broom.
  default_reply: { family: 'dms', icon: BrushCleaning, tone: 'sky', hasKeywords: false },
  tag_added: { family: 'tags', icon: Tag, hasKeywords: false },
  tag_removed: { family: 'tags', icon: Tag, hasKeywords: false },
};

/** Ways to start that answer a comment (the "Say hello first" rule, the post in the preview). */
export const COMMENT_TRIGGERS: readonly TriggerType[] = [
  'comment',
  'mention',
  'live_comment',
  'ad_comment',
];

/**
 * Ways to start with a "Say hello first" step: the comments, and a keyword in a DM. The one rule
 * the builder shows the step by and saves it by (bug 35) — a hello on any other start would be
 * sent without anyone seeing it.
 */
const HELLO_TRIGGERS: readonly TriggerType[] = [...COMMENT_TRIGGERS, 'dm_keyword'];

/** Pure: whether a way to start has the "Say hello first" step. */
export function hasHelloStep(trigger: TriggerType): boolean {
  return HELLO_TRIGGERS.includes(trigger);
}

/**
 * Ways to start with "Reply under their comment" and "Hide their comment": the ones magnozy-be does
 * both for. It refuses go-live with either on any other start, a Live's comments and @mentions
 * included (bug 37).
 */
const COMMENT_OPTION_TRIGGERS: readonly TriggerType[] = ['comment', 'ad_comment'];

/** Pure: whether a way to start has the "Reply under their comment" step. */
export function hasPublicReplyStep(trigger: TriggerType): boolean {
  return COMMENT_OPTION_TRIGGERS.includes(trigger);
}

/** Pure: whether a way to start has the "Hide their comment once the DM is sent" switch. */
export function hasHideCommentSwitch(trigger: TriggerType): boolean {
  return COMMENT_OPTION_TRIGGERS.includes(trigger);
}

/** The tone and icon of a way to start. */
export function triggerLook(type: TriggerType): { tone: Tone; icon: LucideIcon } {
  const meta = TRIGGER_META[type];
  return { tone: meta.tone ?? FAMILY_TONE[meta.family], icon: meta.icon };
}
