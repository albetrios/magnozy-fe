import { z } from 'zod';

import { TAG_COLORS } from '../../shared/tag-tones.ts';

/** magnozy-be's broadcast statuses (`BROADCAST_STATUSES`, BC9). */
const BROADCAST_STATUSES = [
  'draft',
  'scheduled',
  'sending',
  'waiting_for_chats',
  'done',
  'cancelled',
] as const;

/** One broadcast status. */
export type BroadcastStatus = (typeof BROADCAST_STATUSES)[number];

/** The send modes (`BROADCAST_MODES`, BC10). */

/** One send mode. */
export type BroadcastMode = 'now' | 'scheduled' | 'when_chat_opens';

/** The most messages one broadcast holds (BC8). */
export const BROADCAST_MESSAGES_MAX = 3;

/** The longest name magnozy-be keeps (`BROADCAST_NAME_MAX_LENGTH`). */
export const BROADCAST_NAME_MAX_CHARACTERS = 255;

/** A link button on a text message (`linkButtonSchema`). */
const linkButtonSchema = z.object({ title: z.string(), url: z.string() });

/** One link button. */
export type LinkButton = z.infer<typeof linkButtonSchema>;

/**
 * One message, as the automation message list stores it (`automationMessageSchema`).
 * The editor writes `text` messages; any other kind a broadcast already holds
 * is kept as it is (`passthrough`).
 */
const broadcastMessageSchema = z
  .object({
    kind: z.string(),
    wait_minutes: z.number().catch(0),
    text: z.string().optional(),
    buttons: z.array(linkButtonSchema).optional(),
  })
  .loose();

/** One message. */
export type BroadcastMessage = z.infer<typeof broadcastMessageSchema>;

/** One condition of an audience tree — only the parts the list reads. */
const conditionSchema = z
  .object({
    field: z.string().optional(),
    match: z.string().optional(),
    values: z.array(z.string()).optional(),
    from: z.string().optional(),
    items: z.array(z.unknown()).optional(),
  })
  .loose();

/** An audience tree `{ op, items }` (BC12). */
const conditionTreeSchema = z
  .object({ op: z.enum(['and', 'or']), items: z.array(conditionSchema) })
  .loose();

/** An audience tree. */
export type ConditionTree = z.infer<typeof conditionTreeSchema>;

/**
 * The numbers of a broadcast (`numbers`), all counting people: `sent` includes the ones whose
 * message Instagram took without a clear answer, `unconfirmed` says how many they are, and `taps`
 * the people who tapped a button or opened a tracked link.
 */
const broadcastNumbersSchema = z.object({
  matched: z.number(),
  sent: z.number(),
  unconfirmed: z.number().catch(0),
  skipped: z.number(),
  failed: z.number(),
  replies: z.number(),
  taps: z.number(),
});

/**
 * Instagram's stop of the account's broadcasts (`sending_stop`), while this one is sending or waits
 * for chats: its reason (`too_fast`, `login_expired`, …) and its end, `null` when someone must act.
 */
const sendingStopSchema = z.object({
  reason: z.string(),
  stop_until: z.string().nullable(),
});

/** One sending stop. */
export type SendingStop = z.infer<typeof sendingStopSchema>;

/** The Broadcast object (`serializeBroadcast`). */
export const broadcastSchema = z.object({
  id: z.string(),
  channel_account_id: z.string(),
  name: z.string(),
  status: z.enum(BROADCAST_STATUSES),
  mode: z.string(),
  segment_id: z.string().nullable(),
  conditions: conditionTreeSchema.nullable().catch(null),
  messages: z.array(broadcastMessageSchema).catch([]),
  skip_in_automation: z.boolean().catch(true),
  scheduled_at: z.string().nullable(),
  ends_at: z.string().nullable(),
  started_at: z.string().nullable(),
  finished_at: z.string().nullable(),
  cancelled_at: z.string().nullable(),
  cancel_reason: z.string().nullable().optional(),
  numbers: broadcastNumbersSchema,
  sending_stop: sendingStopSchema.nullable().catch(null),
  created_at: z.string(),
  updated_at: z.string(),
});

/** One broadcast. */
export type Broadcast = z.infer<typeof broadcastSchema>;

/** A saved audience (`serializeSegment`). */
export const segmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  conditions: conditionTreeSchema.nullable().catch(null),
  condition_count: z.number().optional(),
});

/** One segment. */
export type Segment = z.infer<typeof segmentSchema>;

/**
 * One tag with its count (`GET /app/contact-tags`), and its picked colour so the
 * chip reads as in the audience (D121).
 */
export const contactTagSchema = z.object({
  tag: z.string(),
  contact_count: z.number(),
  color: z.enum(TAG_COLORS).catch('gray').optional(),
});

/** One tag. */
export type ContactTag = z.infer<typeof contactTagSchema>;

/** The audience count (`POST /app/segments/audience-count`). */
export const audienceCountSchema = z.object({
  matched: z.number().nullable(),
  can_receive_now: z.number().nullable(),
  skipped_in_automation: z.number().nullable(),
  is_counting: z.boolean(),
});

/** One audience count. */
export type AudienceCount = z.infer<typeof audienceCountSchema>;
