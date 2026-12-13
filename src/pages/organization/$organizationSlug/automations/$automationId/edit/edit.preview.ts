import type { TriggerType } from '../../shared/automation-contracts.ts';
import { COMMENT_TRIGGERS, TRIGGER_META } from '../../shared/trigger-catalog.ts';
import { BUILDER_KEYS, DRY_RUN_TIMINGS } from './edit.constants.ts';
import type { BuilderStep } from './edit.rail.ts';

/** The phone's three screens (C-product §3.3 `builder-preview-tab-<src|inbox|dm>`). */
export type PreviewSurface = 'src' | 'inbox' | 'dm';

/** What the source screen shows: the post, the story, or nothing (DM starts open in the inbox). */
export type SourceKind = 'post' | 'story' | null;

/** The frames a dry run plays, per trigger kind (C-product §2.3 #15). */
export type DryStage =
  | 'post'
  | 'comments'
  | 'notification'
  | 'messages'
  | 'story'
  | 'incoming'
  | 'reply'
  | 'complete';

/** Pure: the source screen for a trigger. */
export function sourceKindOf(trigger: TriggerType): SourceKind {
  if (COMMENT_TRIGGERS.includes(trigger)) return 'post';
  if (TRIGGER_META[trigger].family === 'stories') return 'story';
  return null;
}

/**
 * Pure: the screen tabs for a trigger, in tab order — two, as in the prototype: the source
 * (Post / Story; the inbox for DM triggers) and the DM. A dry run still visits the inbox.
 */
export function surfacesOf(trigger: TriggerType): PreviewSurface[] {
  return sourceKindOf(trigger) ? ['src', 'dm'] : ['inbox', 'dm'];
}

const SOURCE_STEPS: ReadonlySet<BuilderStep | 'trigger'> = new Set([
  'trigger',
  'where',
  'story',
  'publicReply',
  'keywords',
]);

/**
 * Pure: the screen a section shows (H:9298): where / story / public reply / keywords / the
 * trigger card → the source (the inbox for DM triggers); everything else → the DM.
 */
export function surfaceOfStep(
  step: BuilderStep | 'trigger',
  trigger: TriggerType,
): PreviewSurface {
  if (!SOURCE_STEPS.has(step)) return 'dm';
  return sourceKindOf(trigger) ? 'src' : 'inbox';
}

/** Pure: the dry run's frames — comments, stories, or anything else. */
export function dryRunStages(trigger: TriggerType): readonly DryStage[] {
  const kind = sourceKindOf(trigger);
  if (kind === 'post')
    return ['post', 'comments', 'notification', 'messages', 'complete'];
  if (kind === 'story') return ['story', 'messages', 'complete'];
  return ['incoming', 'reply', 'complete'];
}

/** Pure: how long a frame stays up (2100 / notification 2300 / end 1900). */
export function stageDuration(stage: DryStage): number {
  if (stage === 'notification') return DRY_RUN_TIMINGS.notification;
  if (stage === 'complete') return DRY_RUN_TIMINGS.end;
  return DRY_RUN_TIMINGS.step;
}

/** Pure: the screen a dry-run frame shows. */
export function surfaceOfStage(stage: DryStage): PreviewSurface {
  if (stage === 'post' || stage === 'comments' || stage === 'story') return 'src';
  if (stage === 'notification' || stage === 'incoming') return 'inbox';
  return 'dm';
}

/** Pure: the dry-run chip's copy key — `messages` reads ④ on comments, ② elsewhere. */
export function dryChipKey(stage: DryStage, kind: SourceKind): string {
  return BUILDER_KEYS.dryChip(
    stage === 'messages' && kind === 'post' ? 'messagesComments' : stage,
  );
}

/**
 * Pure: the section the phone marks (H:9294–9296 `pvCur`) — the one in view, else the first
 * a trigger opens on (where for comments, which story for stories, the words otherwise); none
 * while a dry run plays.
 */
export function previewFocusOf(
  step: BuilderStep | null,
  trigger: TriggerType,
  playing: boolean,
): BuilderStep | null {
  if (playing) return null;
  if (step) return step;
  const kind = sourceKindOf(trigger);
  if (kind === 'post') return 'where';
  return kind === 'story' ? 'story' : 'keywords';
}
