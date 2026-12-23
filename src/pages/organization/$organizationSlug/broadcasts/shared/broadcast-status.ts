import type { Tone } from '@/shared/api/app/app-schema.ts';

import type { BroadcastFilter } from '../broadcasts.search.ts';
import type {
  Broadcast,
  BroadcastStatus,
  ConditionTree,
} from './broadcasts-contracts.ts';

/**
 * The statuses each filter asks magnozy-be for. "Scheduled" also holds the
 * broadcasts waiting for chats to open (both go out later); "Sent" is `done`
 * (D35).
 */
export const FILTER_STATUSES: Readonly<
  Record<Exclude<BroadcastFilter, 'all'>, readonly BroadcastStatus[]>
> = {
  draft: ['draft'],
  scheduled: ['scheduled', 'waiting_for_chats'],
  sending: ['sending'],
  sent: ['done'],
  cancelled: ['cancelled'],
};

/** The statuses that count as "on the way" in the hero. */
export const ON_THE_WAY_STATUSES: readonly BroadcastStatus[] = [
  'scheduled',
  'sending',
  'waiting_for_chats',
];

/** Each status's tone: the chip and the card's sticker (broadcasts.md › chips). */
export const STATUS_TONES: Readonly<Record<BroadcastStatus, Tone>> = {
  draft: 'lavender',
  scheduled: 'sky',
  waiting_for_chats: 'sky',
  sending: 'butter',
  done: 'mint',
  cancelled: 'blush',
};

/** The sticker tone — the chip's tone (a draft's is lavender, as its chip). */
export function stickerToneOf(status: BroadcastStatus): Tone {
  return STATUS_TONES[status];
}

/** The row actions a writer gets, by status (broadcasts.md › Actions). */
export type BroadcastAction = 'edit' | 'delete' | 'cancel' | 'report' | 'duplicate';

/**
 * The actions on one broadcast for a writer; viewers get none. Duplicate (a
 * sent or cancelled one, into a new draft) is the schema-routes action the
 * design's list does not draw (KICKOFF L35).
 */
export function actionsOf(status: BroadcastStatus): readonly BroadcastAction[] {
  switch (status) {
    case 'draft':
      return ['edit', 'delete'];
    case 'scheduled':
      return ['edit', 'cancel'];
    case 'waiting_for_chats':
      return ['report', 'edit', 'cancel'];
    case 'sending':
      return ['report', 'cancel'];
    case 'done':
      return ['report', 'duplicate'];
    case 'cancelled':
      return ['duplicate'];
    default:
      return [];
  }
}

/**
 * Whether a broadcast has a report: a sending or sent one, and one waiting for chats to open, which
 * already sends to everyone who writes (#21).
 */
export function hasReport(status: BroadcastStatus): boolean {
  return hasStarted(status) || status === 'waiting_for_chats';
}

/** How soon a scheduled broadcast is due for it to count as live: within the minute. */
const DUE_SOON_MS = 60_000;

/**
 * Whether a broadcast is live at `now`: going out (`sending`), waiting for chats to open
 * (`waiting_for_chats`), or `scheduled` to start within the minute. The broadcasts page
 * reads again while one is, so a send that finishes or a schedule that starts shows
 * without a reload.
 */
export function isLive(
  broadcast: Pick<Broadcast, 'status' | 'scheduled_at'>,
  now: Date,
): boolean {
  if (broadcast.status === 'sending' || broadcast.status === 'waiting_for_chats') {
    return true;
  }
  if (broadcast.status !== 'scheduled' || broadcast.scheduled_at === null) return false;
  return Date.parse(broadcast.scheduled_at) <= now.getTime() + DUE_SOON_MS;
}

/**
 * Whether the editor may open a broadcast. magnozy-be edits drafts only
 * (`409 broadcast_not_draft`); a scheduled one opens too, and its Save draft
 * takes it off the schedule (a fresh draft, then the cancel — broadcast-editor.md).
 */
export function isEditable(status: BroadcastStatus): boolean {
  return status === 'draft' || isOnSchedule(status);
}

/** Whether a broadcast waits to go out: scheduled, or waiting for chats to open. */
export function isOnSchedule(status: BroadcastStatus): boolean {
  return status === 'scheduled' || status === 'waiting_for_chats';
}

/** Whether a broadcast's time came: it is going out or went out, so an edit leaves it alone. */
export function hasStarted(status: BroadcastStatus): boolean {
  return status === 'sending' || status === 'done';
}

/**
 * "Whole audience" as a condition tree. magnozy-be has no "everyone" audience
 * and refuses an empty tree (BC12: `items` min 1), so the editor sends the
 * one condition every contact meets: first seen after the epoch.
 */
export const WHOLE_AUDIENCE: ConditionTree = {
  op: 'and',
  items: [{ field: 'first_seen', from: '1970-01-01T00:00:00.000Z' }],
};

/**
 * Whether a condition holds exactly these keys: one more (a `to` on `first_seen`, say) makes it
 * a rule the editor's cards cannot draw, kept as a saved audience (#66 review).
 */
function hasExactlyKeys(condition: object, keys: readonly string[]): boolean {
  const own = Object.entries(condition).filter(([, value]) => value !== undefined);
  return own.length === keys.length && own.every(([key]) => keys.includes(key));
}

/** Whether a tree is {@link WHOLE_AUDIENCE} — its one condition and nothing more. */
export function isWholeAudience(tree: ConditionTree | null): boolean {
  if (tree?.items.length !== 1) return false;
  const only = tree.items[0];
  return (
    only?.field === 'first_seen' &&
    only.from === WHOLE_AUDIENCE.items[0]?.from &&
    hasExactlyKeys(only, ['field', 'from'])
  );
}

/** The tags of a "Pick tags" tree (one `tags` · `any` condition and nothing more), else `null`. */
export function tagsOfTree(tree: ConditionTree | null): string[] | null {
  if (tree?.items.length !== 1) return null;
  const only = tree.items[0];
  if (only?.field !== 'tags' || only.match !== 'any') return null;
  if (!hasExactlyKeys(only, ['field', 'match', 'values'])) return null;
  return only.values ?? null;
}

/** A "Pick tags" tree: anyone with at least one of the tags. */
export function tagsTree(tags: readonly string[]): ConditionTree {
  return { op: 'and', items: [{ field: 'tags', match: 'any', values: [...tags] }] };
}

/** Which audience a broadcast goes to, for its meta line. */
export type AudienceKind =
  | { kind: 'whole' }
  | { kind: 'tags'; tags: string[] }
  | { kind: 'segment'; segmentId: string }
  | { kind: 'custom' }
  | { kind: 'none' };

/** Read a broadcast's audience. */
export function audienceOf(
  broadcast: Pick<Broadcast, 'segment_id' | 'conditions'>,
): AudienceKind {
  if (broadcast.segment_id) return { kind: 'segment', segmentId: broadcast.segment_id };
  if (broadcast.conditions === null) return { kind: 'none' };
  if (isWholeAudience(broadcast.conditions)) return { kind: 'whole' };
  const tags = tagsOfTree(broadcast.conditions);
  if (tags) return { kind: 'tags', tags };
  return { kind: 'custom' };
}

/** Whole days a "when the chat opens" broadcast waits (its start to its end). */
export function waitDaysOf(
  broadcast: Pick<Broadcast, 'started_at' | 'ends_at' | 'updated_at'>,
): number {
  if (!broadcast.ends_at) return 0;
  const from = new Date(broadcast.started_at ?? broadcast.updated_at).getTime();
  const days = Math.round((new Date(broadcast.ends_at).getTime() - from) / 86_400_000);
  return Math.max(1, days);
}
