import { z } from 'zod';

import type { ApiData, ApiInit } from '@/core/http/api.ts';
import { wireSchema } from '@/core/http/wire-schema.ts';

import {
  AUTOMATION_STATUSES,
  AUTOMATION_TARGET_SCOPES,
  HEALTH_STATUSES,
  TRIGGER_TYPES,
} from '../../shared/automation-contracts.ts';

/** magnozy-be limits the builder checks before a write (`automation.constants.ts`). */
export const BUILDER_LIMITS = {
  /** The design's name length (magnozy-be allows 255). */
  name: 80,
  keywords: 50,
  keyword: 100,
  starterQuestions: 4,
  starterQuestion: 80,
  publicReplies: 20,
  publicReply: 300,
  /** "Reply like a person" needs at least this many public reply lines. */
  humanReplies: 3,
  messages: 10,
  /**
   * A text message without buttons, in UTF-8 bytes (`AUTOMATION_MESSAGE_TEXT_MAX_BYTES`) — a
   * Gujarati letter takes 3. Also the field's `maxLength` in characters, which never blocks
   * what the server takes: a character is at least one byte.
   */
  messageText: 1000,
  /** A text message with buttons, in characters (`AUTOMATION_BUTTON_TEXT_MAX_LENGTH`). */
  buttonText: 640,
  buttonTitle: 20,
  helloButtons: 3,
  wordings: 10,
  wording: 300,
  tags: 20,
  tag: 50,
  refCode: 64,
  /** Longest wait before a message, in minutes (23 hours). */
  waitMinutes: 1380,
} as const;

/** A link must be a full `https://` address (D36). */
export const HTTPS_URL = /^https:\/\/\S+$/;

/** An Instagram post or story ID as magnozy-be takes it (`INSTAGRAM_ID_PATTERN`): 1–64 digits. */
export const INSTAGRAM_ID = /^\d{1,64}$/;

/** The waits a message cycles through (Right away / 1m / 5m / 1h / 23h — magnozy-be caps at 23h). */
export const MESSAGE_WAITS = [0, 1, 5, 60, 1380] as const;

/**
 * How often the catch-all ("No other automation answered", `default_reply`) answers one person
 * (magnozy-be `AUTOMATION_DEFAULT_REPLY_MODES`).
 */
const DEFAULT_REPLY_MODES = ['once_a_day', 'every_time'] as const;

/** The other events an automation may also start from (magnozy-be `AUTOMATION_ALSO_START_FROM_VALUES`). */
const ALSO_START_FROM = ['story_reply', 'dm'] as const;

/** One "Also start from" way in. */
export type AlsoStartFrom = (typeof ALSO_START_FROM)[number];
/**
 * What a start listens to ({@link AUTOMATION_TARGET_SCOPES}). The builder offers any post, the next
 * post, a date range or one specific post. The others — from one post on, every Live, the next Live
 * — are only kept as saved: no choice shows as picked for them (#17).
 */
export type TargetScope = (typeof AUTOMATION_TARGET_SCOPES)[number];

const linkButton = z.object({ title: z.string(), url: z.string() });
/** A link button on a text message: its title and URL. */
export type LinkButton = z.infer<typeof linkButton>;

const helloButton = z.object({
  title: z.string(),
  action: z.enum(['next', 'link']),
  url: z.string(),
});
/**
 * One button of the hello message: its title and whether it moves to the next message or
 * opens a link.
 */
export type HelloButton = z.infer<typeof helloButton>;

/** A message the builder edits (text with link buttons), or one it carries over untouched. */
const builderMessage = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('text'),
    id: z.string(),
    text: z.string(),
    links: z.array(linkButton),
    waitMinutes: z.number().int().min(0),
  }),
  z.object({
    kind: z.literal('kept'),
    id: z.string(),
    /** The message as magnozy-be holds it (a picture, file, cards…), written back as is. */
    raw: z.record(z.string(), z.unknown()),
    label: z.string(),
  }),
]);
/**
 * A message in the builder's form: a text message it edits or one it carries over
 * untouched.
 */
export type BuilderMessage = z.infer<typeof builderMessage>;
/** A text message the builder edits: its text, link buttons and wait. */
export type TextMessage = Extract<BuilderMessage, { kind: 'text' }>;

/**
 * The builder's form values (react-hook-form). One flat shape for every trigger; the sections
 * a trigger does not show keep their values, and `toWriteBody` leaves out what would act unseen
 * (the hello and the comment options on a start without them, a target its
 * scope does not use).
 */
/** @public The schema its inferred type comes from; kept as the wire contract (eslint forbids a type-only const). */
export const builderValuesSchema = z.object({
  name: z.string(),
  triggerType: z.enum(TRIGGER_TYPES),
  /** "Also start from" — the other ways into the same automation (`also_start_from`). */
  alsoStartFrom: z.array(z.enum(ALSO_START_FROM)),
  /**
   * The catch-all's reply mode as saved (`default_reply_mode`); `null` when none is. No control
   * edits it: the write sends `once_a_day` for a catch-all without one (D10).
   */
  defaultReplyMode: z.enum(DEFAULT_REPLY_MODES).nullable(),
  targetScope: z.enum(AUTOMATION_TARGET_SCOPES),
  targetMediaId: z.string(),
  targetStoryId: z.string(),
  targetStartsAt: z.string(),
  targetEndsAt: z.string(),
  keywords: z.array(z.string()),
  answersAnything: z.boolean(),
  /** How the words match when not answering anything (the saved mode is kept). */
  keywordMode: z.enum(['contains', 'exact', 'similar']),
  starterQuestions: z.array(z.string()),
  refCode: z.string(),
  hideComment: z.boolean(),
  windowOn: z.boolean(),
  /** `datetime-local` values (the browser's time zone). */
  windowStart: z.string(),
  windowEnd: z.string(),
  publicReplyOn: z.boolean(),
  publicReplies: z.array(z.string()),
  mentionOn: z.boolean(),
  humanOn: z.boolean(),
  helloOn: z.boolean(),
  helloText: z.string(),
  helloButtons: z.array(helloButton),
  followOn: z.boolean(),
  followText: z.string(),
  followVisit: z.string(),
  followConfirm: z.string(),
  emailOn: z.boolean(),
  emailWordings: z.array(z.string()),
  phoneOn: z.boolean(),
  phoneWordings: z.array(z.string()),
  messages: z.array(builderMessage),
  tags: z.array(z.string()),
});
/**
 * The builder's react-hook-form values, inferred from `builderValuesSchema`: one flat
 * shape for every trigger.
 */
export type BuilderValues = z.infer<typeof builderValuesSchema>;

/** The automation as `GET /app/automations/{id}` answers it. */
type ApiAutomation = NonNullable<ApiData<'/app/automations/{automation_id}', 'get'>>;

/**
 * Zod schema for an automation as `GET /app/automations/{id}` returns it, checked against
 * the generated API type.
 */
export const automationDetailWire = wireSchema<ApiAutomation>()(
  z.object({
    id: z.string(),
    name: z.string(),
    status: z.enum(AUTOMATION_STATUSES),
    trigger_type: z.enum(TRIGGER_TYPES),
    also_start_from: z.array(z.enum(ALSO_START_FROM)).optional(),
    default_reply_mode: z.enum(DEFAULT_REPLY_MODES).nullish(),
    channel_account_id: z.string(),
    keyword_match: z.enum(['contains', 'exact', 'similar', 'any']),
    keywords: z.array(z.string()),
    target_scope: z.enum(AUTOMATION_TARGET_SCOPES),
    target_instagram_media_id: z.string().nullable(),
    target_instagram_story_id: z.string().nullable(),
    target_starts_at: z.string().nullable(),
    target_ends_at: z.string().nullable(),
    active_starts_at: z.string().nullable(),
    active_ends_at: z.string().nullable(),
    starter_questions: z.array(z.string()),
    ref_code: z.string().nullable(),
    /** The finished link of a link / QR code start; `null` without a name or an account username. */
    link_url: z
      .string()
      .nullish()
      .transform((value) => value ?? null),
    is_public_reply_enabled: z.boolean(),
    public_reply_texts: z.array(z.string()),
    is_public_reply_mention_enabled: z.boolean(),
    is_reply_like_person_enabled: z.boolean(),
    is_hide_comment_after_direct_message_enabled: z.boolean(),
    health: z
      .object({ status: z.enum(HEALTH_STATUSES).nullable().optional() })
      .optional(),
    /** Why it stopped by itself; `null` while it has not. */
    stopped_reason: z
      .string()
      .nullish()
      .transform((value) => value ?? null),
    pro_parts_off: z.array(z.string()).optional(),
    updated_at: z.string(),
    /** The public id of the person who saved it last; `null` when no person did. */
    updated_by_user_id: z
      .string()
      .nullish()
      .transform((value) => value ?? null),
  }),
);
/**
 * The builder parts a plan switch turns on — magnozy-be's features of the same names
 * (`channel-account-capabilities.constants.ts`), off on the Free plan: "Ask for their email",
 * "Ask for their phone number" and "Reply like a person".
 */
export const PLAN_LOCKABLE_FEATURES = [
  'email_ask',
  'phone_ask',
  'reply_like_person',
] as const;

/** One of {@link PLAN_LOCKABLE_FEATURES}. */
export type PlanLockableFeature = (typeof PLAN_LOCKABLE_FEATURES)[number];

/**
 * Zod schema for `GET /app/social/channel-accounts/{channel_account_id}/capabilities` as the
 * builder reads it: each feature, whether this account may use it and, when not, why
 * (`plan_lacks_feature` among the reasons) — the same check go-live refuses with. `feature` and
 * `reason` stay plain strings: a feature or reason magnozy-be adds later must not fail the read.
 */
export const channelAccountCapabilitiesWire = z.object({
  features: z.array(
    z.object({
      feature: z.string(),
      is_allowed: z.boolean(),
      reason: z.string().nullish(),
    }),
  ),
});

/**
 * The `steps` object on its own: the API types it as an empty record (magnozy-be's step union is
 * not in the OpenAPI document), so it is read apart from the wire schema and mapped field by field.
 */
export const automationStepsWire = z.object({ steps: z.record(z.string(), z.unknown()) });

/**
 * An automation as magnozy-be returns it: the parsed wire record plus its untyped `steps`
 * map.
 */
export type AutomationDetailWire = z.output<typeof automationDetailWire> & {
  steps: Record<string, unknown>;
};

/** The automation the builder edits: its record facts and its form values. */
export interface AutomationDetail {
  id: string;
  status: (typeof AUTOMATION_STATUSES)[number];
  channelAccountId: string;
  health: (typeof HEALTH_STATUSES)[number] | null;
  /** Why magnozy-be stopped it by itself (`stopped_reason`); `null` while it has not. */
  stoppedReason: string | null;
  /** Parts magnozy-be switched off because the plan lacks them (`pro_parts_off`). */
  proPartsOff: string[];
  /**
   * The link people open to start it, as magnozy-be builds it from the saved name (`link_url`);
   * `null` when there is none.
   */
  linkUrl: string | null;
  updatedAt: string;
  /**
   * Who saved it last (`updated_by_user_id`, a public user id) — tells this person's own save,
   * made here or elsewhere, from someone else's when a save is refused as `record_changed`.
   */
  updatedByUserId: string | null;
  /** The saved `steps`, kept so parts the builder does not edit are written back as they were. */
  steps: Record<string, unknown>;
  values: BuilderValues;
}

/** The writable body magnozy-be takes on create and update. */
export type AutomationWriteBody = NonNullable<
  ApiInit<'/app/automations/{automation_id}', 'patch'>['body']
>;
