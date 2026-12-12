import { z } from 'zod';

/** meepzo-be's broadcast statuses (`BROADCAST_STATUSES`, BC9). */
export const BROADCAST_STATUSES = [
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
export const BROADCAST_MODES = ['now', 'scheduled', 'when_chat_opens'] as const;

/** One send mode. */
export type BroadcastMode = (typeof BROADCAST_MODES)[number];

/** The most messages one broadcast holds (BC8). */
export const BROADCAST_MESSAGES_MAX = 3;

/** The longest name meepzo-be keeps (`BROADCAST_NAME_MAX_LENGTH`). */
export const BROADCAST_NAME_MAX_CHARACTERS = 255;

/** A link button on a text message (`linkButtonSchema`). */
export const linkButtonSchema = z.object({ title: z.string(), url: z.string() });

/** One link button. */
export type LinkButton = z.infer<typeof linkButtonSchema>;

/**
 * One message, as the automation message list stores it (`automationMessageSchema`).
 * The editor writes `text` messages; any other kind a broadcast already holds
 * is kept as it is (`passthrough`).
 */
export const broadcastMessageSchema = z
  .object({
    kind: z.string(),
    wait_minutes: z.number().catch(0),
    text: z.string().optional(),
    buttons: z.array(linkButtonSchema).optional(),
  })
  .passthrough();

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
  .passthrough();

/** An audience tree `{ op, items }` (BC12). */
export const conditionTreeSchema = z
  .object({ op: z.enum(['and', 'or']), items: z.array(conditionSchema) })
  .passthrough();

/** An audience tree. */
export type ConditionTree = z.infer<typeof conditionTreeSchema>;

/** The six numbers of a broadcast (`numbers`). */
export const broadcastNumbersSchema = z.object({
  matched: z.number(),
  sent: z.number(),
  skipped: z.number(),
  failed: z.number(),
  replies: z.number(),
  taps: z.number(),
});

/** The six numbers. */
export type BroadcastNumbers = z.infer<typeof broadcastNumbersSchema>;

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

/** One connected account (`GET /app/social/channel-accounts`). */
export const channelAccountSchema = z.object({
  id: z.string(),
  display_name: z.string().nullable(),
});

/** One connected account. */
export type ChannelAccount = z.infer<typeof channelAccountSchema>;

/** One tag with its count (`GET /app/contact-tags`). */
export const contactTagSchema = z.object({ tag: z.string(), contact_count: z.number() });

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
