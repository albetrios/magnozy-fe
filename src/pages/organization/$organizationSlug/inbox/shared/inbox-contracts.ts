import { z } from 'zod';

/**
 * The team inbox's wire shapes — meepzo-be `instagram-conversation` and
 * `instagram-conversation-message` (`/api/v1/app/social/instagram/conversations…`).
 * Field names stay snake_case as the API sends them; nothing is renamed on the way in.
 */

/** A conversation's state (`INSTAGRAM_CONVERSATION_STATES`). */
export const conversationStateSchema = z.enum([
  'open',
  'waiting_on_us',
  'waiting_on_contact',
  'closed',
]);

/** Who sent a message (`INSTAGRAM_CONVERSATION_SENDER_TYPES`). */
export const senderTypeSchema = z.enum([
  'contact',
  'automation',
  'broadcast',
  'team_member',
  'instagram_app',
]);

/** One message author kind. */
export type SenderType = z.infer<typeof senderTypeSchema>;

/** The conversation object of the list, the get and every write. */
export const conversationSchema = z.object({
  id: z.string(),
  contact: z.object({
    id: z.string(),
    username: z.string().nullable(),
    full_name: z.string().nullable(),
    profile_picture_url: z.string().nullable(),
  }),
  channel_account_id: z.string(),
  state: conversationStateSchema,
  taken_by: z.enum(['team_member', 'instagram_app']).nullable(),
  taken_by_member_id: z.string().nullable(),
  taken_at: z.string().nullable(),
  snoozed_until: z.string().nullable(),
  unread_count: z.number(),
  last_message: z.object({
    sender_type: senderTypeSchema,
    kind: z.string().nullable(),
    preview: z.string().nullable(),
    at: z.string(),
  }),
  window: z.object({
    is_open: z.boolean(),
    ends_at: z.string().nullable(),
  }),
  updated_at: z.string(),
});

/** One conversation of the team inbox. */
export type Conversation = z.infer<typeof conversationSchema>;

/** The inbox's badge counts (`GET …/conversations/counts`). */
export const conversationCountsSchema = z.object({
  unread: z.number(),
  mine: z.number(),
  unassigned: z.number(),
  waiting_on_us: z.number(),
});

/** The badge counts. */
export type ConversationCounts = z.infer<typeof conversationCountsSchema>;

/** `GET …/conversations/changes` meta: the next cursor, or a full reload. */
export const conversationChangesMetaSchema = z.object({
  next_since: z.string(),
  is_full_reload_needed: z.boolean(),
});

/** A team reply's send status (`INSTAGRAM_CONVERSATION_MESSAGE_SEND_STATUSES`). */
export const sendStatusSchema = z.enum(['sending', 'sent', 'failed']);

/** A message's send status. */
export type SendStatus = z.infer<typeof sendStatusSchema>;

/** One message of a conversation, either way. */
export const messageSchema = z.object({
  id: z.string(),
  sender_type: senderTypeSchema,
  kind: z.string(),
  text: z.string().nullable(),
  attachments: z.array(z.object({ type: z.string(), url: z.string().nullable() })),
  reaction: z.object({ emoji: z.string() }).nullable(),
  automation: z.object({ id: z.string(), name: z.string() }).nullable(),
  broadcast: z.object({ id: z.string(), name: z.string() }).nullable(),
  sent_by: z.object({ member_id: z.string(), name: z.string().nullable() }).nullable(),
  send_status: sendStatusSchema.nullable(),
  failure_reason: z.string().nullable(),
  is_edited: z.boolean(),
  is_unsent: z.boolean(),
  tap: z
    .object({
      source: z.enum(['button', 'quick_reply', 'starter']),
      title: z.string().nullable(),
    })
    .nullable(),
  seen_at: z.string().nullable(),
  sent_at: z.string(),
});

/** One message. */
export type Message = z.infer<typeof messageSchema>;

/** meepzo-be's reply text limit (`INSTAGRAM_TEXT_MAX_CHARACTERS`, the composer's maxLength). */
export const REPLY_MAX_CHARACTERS = 1000;

/** The composer's form: the reply text, 1–1,000 characters after trimming. */
export const replyFormSchema = z.object({
  text: z.string().trim().min(1).max(REPLY_MAX_CHARACTERS),
});

/** The composer's values. */
export type ReplyForm = z.infer<typeof replyFormSchema>;
