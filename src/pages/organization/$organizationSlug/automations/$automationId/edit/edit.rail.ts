import {
  type AppIcon,
  Camera,
  Compass,
  Hand,
  Hash,
  InstagramMark,
  Mail,
  MessageSquareReply,
  ScrollText,
  Send,
  Tag,
  UserPlus,
} from '@/shared/icons/index.ts';

import type { TriggerType } from '../../shared/automation-contracts.ts';
import {
  COMMENT_TRIGGERS,
  hasHelloStep,
  TRIGGER_META,
} from '../../shared/trigger-catalog.ts';

/** The builder's sections after the trigger card, in editor order (H:3801 jump rail). */
export type BuilderStep =
  | 'where'
  | 'story'
  | 'keywords'
  | 'questions'
  | 'refCode'
  | 'publicReply'
  | 'hello'
  | 'follow'
  | 'collect'
  | 'messages'
  | 'tags';

/**
 * Pure: the steps a trigger shows, in order (D38, from the prototype's `sc-if` conditions and
 * automation-builder.md › Multi-step flow):
 * - post comments: where, words, public reply, hello, follow, collect, messages, tags;
 * - live / ad comments and @mentions: the same without "where";
 * - story replies: which story, words, then follow…tags (no public reply, no hello);
 * - DM keyword: words, hello (optional), follow…tags;
 * - starter questions add their questions, a link / QR code its ref code;
 * - every other trigger answers anything: follow, collect, messages, tags.
 */
export function railSteps(trigger: TriggerType): BuilderStep[] {
  const isComment = COMMENT_TRIGGERS.includes(trigger);
  const steps: BuilderStep[] = [];
  if (trigger === 'comment') steps.push('where');
  if (trigger === 'story_reply') steps.push('story');
  if (TRIGGER_META[trigger].hasKeywords) steps.push('keywords');
  if (trigger === 'starter_question') steps.push('questions');
  if (trigger === 'ref_link') steps.push('refCode');
  if (isComment) steps.push('publicReply');
  if (hasHelloStep(trigger)) steps.push('hello');
  steps.push('follow', 'collect', 'messages', 'tags');
  return steps;
}

/** The icon of each step, on the rail and on its section. */
export const STEP_ICON: Record<BuilderStep, AppIcon> = {
  // The prototype's outline Instagram glyph (H:3856).
  where: InstagramMark,
  story: Camera,
  keywords: Hash,
  questions: ScrollText,
  refCode: Compass,
  // Stand-ins until the icon barrel exports `MessageSquareReply` and `Hand` (lead patch).
  publicReply: MessageSquareReply,
  hello: Hand,
  follow: UserPlus,
  collect: Mail,
  messages: Send,
  tags: Tag,
};
