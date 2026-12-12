import { z } from 'zod';

/**
 * The audience's wire shapes — meepzo-be `contact`, `contact-tag`,
 * `contact-property`, `contact-export` and `channel-account`
 * (`/api/v1/app/…`). Field names stay snake_case as the API sends them.
 */

/** One custom property value (text, number, yes/no or a date / option string). */
export const propertyValueSchema = z.union([z.string(), z.number(), z.boolean()]);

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
  counts: z.object({ link_clicks: z.number() }).partial().passthrough(),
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

/** meepzo-be's tag colours (`CONTACT_TAG_COLORS`). */
export const TAG_COLORS = [
  'gray',
  'red',
  'orange',
  'yellow',
  'green',
  'teal',
  'blue',
  'indigo',
  'purple',
  'pink',
] as const;

/** One tag colour. */
export type TagColor = (typeof TAG_COLORS)[number];

/**
 * One tag of `GET /app/contact-tags`. The catalog fields (`id`, `color`,
 * `updated_at`, `used_by`) are present once the tag catalog is wired; without
 * them a tag can be read but not renamed, recoloured, merged or deleted.
 */
export const contactTagSchema = z.object({
  tag: z.string(),
  contact_count: z.number(),
  id: z.string().optional(),
  name: z.string().optional(),
  color: z.enum(TAG_COLORS).catch('gray').optional(),
  updated_at: z.string().optional(),
  used_by: z
    .object({ automation_count: z.number(), segment_count: z.number() })
    .optional(),
});

/** One tag with its count. */
export type ContactTag = z.infer<typeof contactTagSchema>;

/** meepzo-be's custom property types (`CONTACT_PROPERTY_TYPES`). */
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

/** One connected account (`GET /app/social/channel-accounts`). */
export const channelAccountSchema = z.object({
  id: z.string(),
  channel: z.string(),
  display_name: z.string().nullable(),
  profile_picture_url: z.string().nullable(),
  connection_status: z.string(),
});

/** One connected account. */
export type ChannelAccount = z.infer<typeof channelAccountSchema>;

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

/** meepzo-be's tag length (`CONTACT_TAG_MAX_LENGTH`). */
export const TAG_MAX_CHARACTERS = 50;

/** meepzo-be's note length (contact PATCH `note`). */
export const NOTE_MAX_CHARACTERS = 2000;

/** meepzo-be's property label length (`CONTACT_PROPERTY_LABEL_MAX_LENGTH`). */
export const PROPERTY_LABEL_MAX_CHARACTERS = 50;

/** The create-property form: a label, a type, and (for one-of) comma-separated options. */
export const propertyFormSchema = z
  .object({
    label: z.string().trim().min(1).max(PROPERTY_LABEL_MAX_CHARACTERS),
    type: z.enum(PROPERTY_TYPES),
    options: z.string(),
  })
  .refine(
    (value) =>
      value.type !== 'one_of' ||
      value.options.split(',').filter((option) => option.trim()).length >= 2,
    { path: ['options'], message: 'options' },
  );

/** The create-property form's values. */
export type PropertyForm = z.infer<typeof propertyFormSchema>;
