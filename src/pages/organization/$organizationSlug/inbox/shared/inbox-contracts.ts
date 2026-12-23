import { z } from 'zod';

import { utf8ByteLength } from '@/lib/utf8-byte-length.ts';

import { TAG_COLORS } from '../../shared/tag-tones.ts';
import { INBOX_KEYS } from '../inbox.constants.ts';
import { isBlankText } from './reply-text.ts';

/**
 * The team inbox's wire shapes — magnozy-be `instagram-conversation` and
 * `instagram-conversation-message` (`/api/v1/app/social/instagram/conversations…`).
 * Field names stay snake_case as the API sends them; nothing is renamed on the way in.
 */

/** A conversation's state (`INSTAGRAM_CONVERSATION_STATES`). */
const conversationStateSchema = z.enum([
  'open',
  'waiting_on_us',
  'waiting_on_contact',
  'closed',
]);

/** Who sent a message (`INSTAGRAM_CONVERSATION_SENDER_TYPES`). */
const senderTypeSchema = z.enum([
  'contact',
  'automation',
  'broadcast',
  'team_member',
  'instagram_app',
]);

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
    /**
     * It was taken back: the row says so, and `preview` is empty (contract C1 of
     * fix-inbox-truth-and-handover). Absent from a server of before it.
     */
    is_unsent: z.boolean().optional(),
    at: z.string(),
  }),
  window: z.object({
    is_open: z.boolean(),
    ends_at: z.string().nullable(),
    /**
     * Which window sets `ends_at` (contract C5): `ad` — the 7 days after her message from a
     * Click-to-Message ad; `standard` — 24 hours after her last message. Absent or unknown → the
     * composer reads the kind from the end itself; an end more than a day ahead is the ad window
     * even under `standard`, which a server from before C5 sends for every chat (`replyWindowOf`).
     */
    kind: z.enum(['standard', 'ad']).optional().catch(undefined),
  }),
  updated_at: z.string(),
});

/** One conversation of the team inbox. */
export type Conversation = z.infer<typeof conversationSchema>;

/**
 * The few contact fields the thread's contact strip shows (`GET /app/contacts/{id}`):
 * tags, email, phone and the automation that brought them in.
 */
export const conversationContactSchema = z.object({
  id: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  tags: z.array(z.string()),
  first_automation: z.object({ id: z.string(), name: z.string() }).nullable().optional(),
});

/** The contact strip's contact. */
export type ConversationContact = z.infer<typeof conversationContactSchema>;

/**
 * One tag of the account's tag list (`GET /app/contact-tags`), read for its
 * picked colour so a tag chip here matches the audience's (D121).
 */
export const tagColorSchema = z.object({
  tag: z.string(),
  color: z.enum(TAG_COLORS).catch('gray').optional(),
});

/** One tag with its colour. */
export type TagColorEntry = z.infer<typeof tagColorSchema>;

/** `GET …/conversations/changes` meta: the next cursor, or a full reload. */
export const conversationChangesMetaSchema = z.object({
  next_since: z.string(),
  is_full_reload_needed: z.boolean(),
});

/** A team reply's send status (`INSTAGRAM_CONVERSATION_MESSAGE_SEND_STATUSES`). */
const sendStatusSchema = z.enum(['sending', 'sent', 'failed']);

/** One message of a conversation, either way. */
export const messageSchema = z.object({
  id: z.string(),
  sender_type: senderTypeSchema,
  kind: z.string(),
  text: z.string().nullable(),
  attachments: z.array(
    z.object({
      type: z.string(),
      url: z.string().nullable(),
      /**
       * A shared post's caption (Meta's `ig_post` `title`) — proposed magnozy-be field; absent
       * from a server that does not keep it yet, so the card shows the picture alone.
       */
      caption: z.string().nullable().optional().catch(null),
    }),
  ),
  /** `igcm_…` of the message this one answers (Instagram's swipe-to-reply), or null. */
  reply_to_message_id: z.string().nullable().optional().catch(null),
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
  /**
   * What the account sent beyond the text (`sent_content`, magnozy-be IX1–IX2): the buttons and
   * quick replies the bubble carries, drawn as the automation preview draws them. Absent or
   * malformed → none shown.
   */
  sent_content: z
    .object({
      buttons: z.array(z.object({ title: z.string() })).optional(),
      quick_replies: z.array(z.object({ title: z.string() })).optional(),
    })
    .nullable()
    .optional()
    .catch(null),
  seen_at: z.string().nullable(),
  sent_at: z.string(),
});

/** One message. */
export type Message = z.infer<typeof messageSchema>;

/**
 * magnozy-be's reply text limit in UTF-8 bytes (`AUTOMATION_MESSAGE_TEXT_MAX_BYTES`, Instagram's
 * DM text limit): a Latin letter takes 1, a Gujarati or Hindi letter 3, most emoji 4 — so it is
 * never a `maxLength` in characters (D8).
 */
export const REPLY_MAX_BYTES = 1000;

/**
 * The composer's form: the reply text, trimmed. Blank — only whitespace and invisible characters
 * such as U+200B — is empty ("Write a message first", D9); more than {@link REPLY_MAX_BYTES} UTF-8
 * bytes is too long (D8). Each message is the copy key the composer shows.
 */
export const replyFormSchema = z.object({
  text: z
    .string()
    .trim()
    .refine((text) => !isBlankText(text), {
      message: INBOX_KEYS.toast.empty,
      abort: true,
    })
    .refine((text) => utf8ByteLength(text) <= REPLY_MAX_BYTES, {
      message: INBOX_KEYS.composer.tooLong,
    }),
});

/** The composer's values. */
export type ReplyForm = z.infer<typeof replyFormSchema>;

/** The start of a temporary bubble's id: a reply on its way, not yet magnozy-be's message. */
const PENDING_REPLY_PREFIX = 'pending_';

/** A new temporary bubble's id. */
export function newPendingReplyId(): string {
  return `${PENDING_REPLY_PREFIX}${crypto.randomUUID()}`;
}

/** Whether a message is a reply still on its way (`newPendingReplyId`). */
export function isPendingReplyId(id: string): boolean {
  return id.startsWith(PENDING_REPLY_PREFIX);
}
