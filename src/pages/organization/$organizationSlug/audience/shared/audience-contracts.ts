import { z } from 'zod';

import { TAG_COLORS, type TagColor } from '../../shared/tag-tones.ts';
import { propertyOptionsOf } from './audience-properties.ts';

/**
 * The audience's wire shapes — magnozy-be `contact`, `contact-tag`,
 * `contact-property`, `contact-export` and `channel-account`
 * (`/api/v1/app/…`). Field names stay snake_case as the API sends them.
 */

/** One custom property value (text, number, yes/no or a date / option string). */
const propertyValueSchema = z.union([z.string(), z.number(), z.boolean()]);

/** A contact as the list (`GET /app/contacts`) answers it. */
export const contactSchema = z.object({
  id: z.string(),
  channel_account_id: z.string(),
  username: z.string().nullable(),
  full_name: z.string().nullable(),
  profile_picture_url: z.string().nullable(),
  followers_count: z.number().nullable(),
  is_following_account: z.boolean().nullable(),
  is_followed_by_account: z.boolean().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  tags: z.array(z.string()),
  is_opted_out: z.boolean(),
  is_automations_paused: z.boolean(),
  came_in_via: z.string().nullable(),
  first_automation_id: z.string().nullable(),
  first_seen_at: z.string(),
  last_message_received_at: z.string(),
  is_chat_open: z.boolean(),
  counts: z.object({ link_clicks: z.number() }).partial().loose(),
  current_automation: z.object({ id: z.string(), name: z.string() }).nullable(),
  properties: z.record(z.string(), propertyValueSchema),
  updated_at: z.string(),
});

/** One contact row. */
export type Contact = z.infer<typeof contactSchema>;

/** A contact as `GET /app/contacts/{id}` answers it (the detail drawer). */
export const contactDetailSchema = contactSchema.extend({
  note: z.string().nullable(),
  first_automation: z.object({ id: z.string(), name: z.string() }).nullable(),
  open_run_count: z.number(),
  counts: z.object({
    messages_sent: z.number(),
    comments: z.number(),
    automations_triggered: z.number(),
    link_clicks: z.number(),
  }),
  instagram_conversation: z
    .object({
      id: z.string(),
      state: z.string(),
      taken_by: z.string().nullable(),
      unread_count: z.number(),
      last_message_at: z.string().nullable(),
    })
    .nullable(),
});

/** One contact's detail. */
export type ContactDetail = z.infer<typeof contactDetailSchema>;

/** One tag colour (magnozy-be `CONTACT_TAG_COLORS`, kept with the tag tones). */
export type { TagColor };

/**
 * One tag of `GET /app/contact-tags` (and `POST /app/contact-tags`'s answer):
 * every tag of the account — the ones no contact carries yet included, with
 * `contact_count` 0 — each with its catalog id and colour.
 */
export const contactTagSchema = z.object({
  id: z.string(),
  tag: z.string(),
  name: z.string(),
  color: z.enum(TAG_COLORS).catch('gray'),
  contact_count: z.number(),
  updated_at: z.string(),
  used_by: z
    .object({ automation_count: z.number(), segment_count: z.number() })
    .optional(),
});

/**
 * The warning a tag's rename or merge answers with (`meta.warnings`,
 * `contact_tag_in_use`): the saved segments that still name the old tag.
 */
export const tagWarningsSchema = z
  .object({
    warnings: z.array(z.object({ segments: z.array(z.object({ name: z.string() })) })),
  })
  .catch({ warnings: [] });

/** One tag with its count. */
export type ContactTag = z.infer<typeof contactTagSchema>;

/** magnozy-be's custom property types (`CONTACT_PROPERTY_TYPES`). */
export const PROPERTY_TYPES = ['text', 'number', 'yes_no', 'date', 'one_of'] as const;

/** One property type. */
export type PropertyType = (typeof PROPERTY_TYPES)[number];

/** One custom property (`GET /app/contact-properties`). */
export const contactPropertySchema = z.object({
  id: z.string(),
  key: z.string(),
  label: z.string(),
  type: z.enum(PROPERTY_TYPES),
  options: z.array(z.object({ value: z.string(), label: z.string() })).nullable(),
});

/** One custom property. */
export type ContactProperty = z.infer<typeof contactPropertySchema>;

/** A CSV export's state (`GET /app/contact-exports/{id}`). */
export const contactExportSchema = z.object({
  id: z.string(),
  status: z.enum(['pending', 'processing', 'completed', 'failed']),
  row_count: z.number().nullable(),
  file_name: z.string().nullable(),
  download_url: z.string().nullable(),
});

/** One export. */
export type ContactExport = z.infer<typeof contactExportSchema>;

/** The bulk-action answer: how many contacts the queued job matched. */
export const bulkActionResultSchema = z.object({
  matched_count: z.number(),
});

/**
 * A bulk delete's start (`POST /app/contacts/bulk-deletions`): its id and the
 * end of its restore window — nothing is erased before `restore_until`.
 */
export const bulkDeletionStartedSchema = z.object({
  id: z.string(),
  matched_count: z.number(),
  restore_until: z.string(),
});

/** One started bulk delete. */
export type BulkDeletionStarted = z.infer<typeof bulkDeletionStartedSchema>;

/**
 * magnozy-be's bulk-delete undo window (`CONTACT_BULK_DELETE_GRACE_SECONDS`):
 * `restore_until` is the delete's start plus this. The answer carries no other
 * server time, so the website waits this long rather than comparing
 * `restore_until` with its own clock, which may be minutes off.
 */
export const BULK_DELETE_GRACE_MS = 10_000;

/** One condition of magnozy-be's audience tree (`{ field, … }`), read loosely. */
const segmentConditionSchema = z.record(z.string(), z.unknown());

/**
 * magnozy-be's audience tree: a group `{ op, items }` whose items are
 * conditions or groups of conditions (at most two levels).
 */
const segmentConditionsSchema = z.object({
  op: z.enum(['and', 'or']),
  items: z.array(segmentConditionSchema),
});

/** A saved segment (`serializeSegment`, `/app/segments`). */
export const segmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  conditions: segmentConditionsSchema,
});

/** One wire segment. */
export type SegmentWire = z.infer<typeof segmentSchema>;

/**
 * One of the account's posts or reels (`GET /app/social/instagram/accounts/{id}/media`)
 * — the fields the engagement rule's post picker reads.
 */
export const instagramMediaSchema = z.object({
  instagram_media_id: z.string(),
  kind: z.enum(['post', 'reel', 'ad_post']).catch('post'),
  caption: z.string().nullable(),
  published_at: z.string().nullable(),
});

/** One post or reel. */
export type InstagramMedia = z.infer<typeof instagramMediaSchema>;

/** magnozy-be's tag length (`CONTACT_TAG_MAX_LENGTH`). */
export const TAG_MAX_CHARACTERS = 50;

/** magnozy-be's note length (contact PATCH `note`). */
export const NOTE_MAX_CHARACTERS = 2000;

/** magnozy-be's property label length (`CONTACT_PROPERTY_LABEL_MAX_LENGTH`). */
export const PROPERTY_LABEL_MAX_CHARACTERS = 50;

/** The create-property form: a label, a type, and (for one-of) comma-separated options. */
export const propertyFormSchema = z
  .object({
    label: z.string().trim().min(1).max(PROPERTY_LABEL_MAX_CHARACTERS),
    type: z.enum(PROPERTY_TYPES),
    options: z.string(),
  })
  .refine(
    // The options that will really be saved (each label once), not the raw comma parts.
    (value) => value.type !== 'one_of' || propertyOptionsOf(value.options).length >= 2,
    { path: ['options'], message: 'options' },
  );

/** The create-property form's values. */
export type PropertyForm = z.infer<typeof propertyFormSchema>;
