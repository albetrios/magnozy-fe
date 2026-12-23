import type { StartSeed } from '../../shared/start-catalog.ts';
import {
  hasHelloStep,
  hasHideCommentSwitch,
  hasPublicReplyStep,
} from '../../shared/trigger-catalog.ts';
import { alsoStartFor } from './components/TriggerSection/also-start.model.ts';
import type {
  AutomationDetail,
  AutomationDetailWire,
  AutomationWriteBody,
  BuilderMessage,
  BuilderValues,
  HelloButton,
  LinkButton,
} from './edit.contracts.ts';

type Loose = Record<string, unknown>;

const isRecord = (value: unknown): value is Loose =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const recordOf = (value: unknown): Loose => (isRecord(value) ? value : {});
const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const textOf = (value: unknown): string => (typeof value === 'string' ? value : '');
const stringsOf = (value: unknown): string[] =>
  listOf(value).filter((item) => typeof item === 'string');

/** Pure: an ISO instant as a `datetime-local` value in this browser's zone ('' for none). */
export function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

/** Pure: a `datetime-local` value as an ISO instant, `null` when empty or unreadable. */
export function fromLocalInput(local: string): string | null {
  if (!local) return null;
  const date = new Date(local);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Pure: the date window of saved values as the list row carries it; both `null` when it is off. */
export function savedWindowOf(
  values: Pick<BuilderValues, 'windowOn' | 'windowStart' | 'windowEnd'>,
): { windowStartsAt: string | null; windowEndsAt: string | null } {
  if (!values.windowOn) return { windowStartsAt: null, windowEndsAt: null };
  return {
    windowStartsAt: fromLocalInput(values.windowStart),
    windowEndsAt: fromLocalInput(values.windowEnd),
  };
}

let messageSeq = 0;
/** A client id for a message row (React keys, move up / down). */
export const messageId = () => `msg-${++messageSeq}`;

/** The copy a fresh draft is prefilled with (from the builder namespace). */
export interface SeedCopy {
  helloText: string;
  helloButton: string;
  followText: string;
  followVisit: string;
  followConfirm: string;
  emailWording: string;
  phoneWording: string;
  message: string;
  publicReplies: string[];
  starterQuestions: string[];
}

const EMPTY_VALUES: Omit<BuilderValues, 'triggerType'> = {
  name: '',
  alsoStartFrom: [],
  defaultReplyMode: null,
  targetScope: 'any',
  targetMediaId: '',
  targetStoryId: '',
  targetStartsAt: '',
  targetEndsAt: '',
  keywords: [],
  answersAnything: false,
  keywordMode: 'similar',
  starterQuestions: [],
  refCode: '',
  hideComment: false,
  windowOn: false,
  windowStart: '',
  windowEnd: '',
  publicReplyOn: false,
  publicReplies: [],
  mentionOn: false,
  humanOn: false,
  helloOn: false,
  helloText: '',
  helloButtons: [],
  followOn: false,
  followText: '',
  followVisit: '',
  followConfirm: '',
  emailOn: false,
  emailWordings: [],
  phoneOn: false,
  phoneWordings: [],
  messages: [],
  tags: [],
};

/** Pure: the values of a fresh draft from a picker row (new-automation.md › What picking does). */
export function valuesFromSeed(seed: StartSeed, copy: SeedCopy): BuilderValues {
  const isComment = seed.trigger === 'comment';
  return {
    ...EMPTY_VALUES,
    triggerType: seed.trigger,
    answersAnything: seed.answersAnything,
    // Starter questions match exactly (new-automation.md › What picking does).
    keywordMode: seed.starterQuestions ? 'exact' : 'similar',
    starterQuestions: seed.starterQuestions ? copy.starterQuestions : [],
    // The prototype keeps "Reply under their comment" off on a fresh draft (H:6869), lines prefilled.
    publicReplyOn: false,
    publicReplies: isComment ? copy.publicReplies : [],
    helloOn: seed.hello,
    helloText: copy.helloText,
    helloButtons: [{ title: copy.helloButton, action: 'next', url: '' }],
    followOn: seed.follow,
    followText: copy.followText,
    followVisit: copy.followVisit,
    followConfirm: copy.followConfirm,
    emailOn: seed.email,
    emailWordings: [copy.emailWording],
    phoneWordings: [copy.phoneWording],
    messages: [
      { kind: 'text', id: messageId(), text: copy.message, links: [], waitMinutes: 0 },
    ],
  };
}

function helloButtonsOf(raw: unknown): HelloButton[] {
  return listOf(raw).map((button) => {
    const value = recordOf(button);
    return {
      title: textOf(value.title),
      action: value.action === 'link' ? 'link' : 'next',
      url: textOf(value.url),
    };
  });
}

function linksOf(raw: unknown): LinkButton[] {
  return listOf(raw).map((button) => {
    const value = recordOf(button);
    return { title: textOf(value.title), url: textOf(value.url) };
  });
}

function messagesOf(raw: unknown): BuilderMessage[] {
  return listOf(raw).map((message): BuilderMessage => {
    const value = recordOf(message);
    if (value.kind === 'text') {
      return {
        kind: 'text',
        id: messageId(),
        text: textOf(value.text),
        links: linksOf(value.buttons),
        waitMinutes: typeof value.wait_minutes === 'number' ? value.wait_minutes : 0,
      };
    }
    return { kind: 'kept', id: messageId(), raw: value, label: textOf(value.kind) };
  });
}

/** Pure: the builder's view of a saved automation. */
export function detailFromWire(wire: AutomationDetailWire): AutomationDetail {
  const steps = wire.steps;
  const hello = recordOf(steps.hello);
  const helloFirst = recordOf(listOf(hello.versions)[0]);
  const follow = recordOf(steps.follow);
  const followFirst = recordOf(listOf(follow.versions)[0]);
  const email = recordOf(steps.email);
  const phone = recordOf(steps.phone);
  const tags = recordOf(steps.tags);
  const windowOn = wire.active_starts_at !== null || wire.active_ends_at !== null;
  return {
    id: wire.id,
    status: wire.status,
    channelAccountId: wire.channel_account_id,
    health: wire.health?.status ?? null,
    stoppedReason: wire.stopped_reason ?? null,
    proPartsOff: wire.pro_parts_off ?? [],
    linkUrl: wire.link_url,
    updatedAt: wire.updated_at,
    updatedByUserId: wire.updated_by_user_id,
    steps,
    values: {
      name: wire.name,
      triggerType: wire.trigger_type,
      alsoStartFrom: wire.also_start_from ?? [],
      defaultReplyMode: wire.default_reply_mode ?? null,
      targetScope: wire.target_scope,
      targetMediaId: wire.target_instagram_media_id ?? '',
      targetStoryId: wire.target_instagram_story_id ?? '',
      targetStartsAt: toLocalInput(wire.target_starts_at),
      targetEndsAt: toLocalInput(wire.target_ends_at),
      keywords: wire.keywords,
      answersAnything: wire.keyword_match === 'any',
      keywordMode: wire.keyword_match === 'any' ? 'similar' : wire.keyword_match,
      starterQuestions: wire.starter_questions,
      refCode: wire.ref_code ?? '',
      hideComment: wire.is_hide_comment_after_direct_message_enabled,
      windowOn,
      windowStart: toLocalInput(wire.active_starts_at),
      windowEnd: toLocalInput(wire.active_ends_at),
      publicReplyOn: wire.is_public_reply_enabled,
      publicReplies: wire.public_reply_texts,
      mentionOn: wire.is_public_reply_mention_enabled,
      humanOn: wire.is_reply_like_person_enabled,
      helloOn: hello.on === true,
      helloText: textOf(helloFirst.text),
      helloButtons: helloButtonsOf(helloFirst.buttons),
      followOn: follow.on === true,
      followText: textOf(followFirst.text),
      followVisit: textOf(followFirst.profile_button_title),
      followConfirm: textOf(followFirst.following_button_title),
      emailOn: email.on === true,
      emailWordings: stringsOf(email.wordings),
      phoneOn: phone.on === true,
      phoneWordings: stringsOf(phone.wordings),
      messages: messagesOf(steps.messages),
      tags: tags.on === true ? stringsOf(tags.list) : [],
    },
  };
}

/** Pure: the first version replaced, the other versions kept as saved. */
function withFirstVersion(saved: unknown, first: Loose): Loose[] {
  return [first, ...listOf(recordOf(saved).versions).slice(1).map(recordOf)];
}

function messageToWire(message: BuilderMessage): Loose {
  if (message.kind === 'kept') return message.raw;
  const body: Loose = {
    kind: 'text',
    text: message.text,
    wait_minutes: message.waitMinutes,
  };
  if (message.links.length > 0) body.buttons = message.links;
  return body;
}

/**
 * Pure: the reply mode to write — the saved one kept; `once_a_day` (magnozy-be's default for a
 * catch-all) when a catch-all has none, which go-live otherwise refuses (D10, #37).
 */
function defaultReplyModeOf(values: BuilderValues): BuilderValues['defaultReplyMode'] {
  if (values.defaultReplyMode !== null) return values.defaultReplyMode;
  return values.triggerType === 'default_reply' ? 'once_a_day' : null;
}

/** The switches only some starts show: the hello, the public reply and "Hide their comment". */
type StartSwitches = Pick<BuilderValues, 'helloOn' | 'publicReplyOn' | 'hideComment'>;

/**
 * Pure: those switches as a save stores them — on only where the start shows them (bugs 35, 37). A
 * hidden hello would be sent without anyone seeing it here; a hidden comment option makes
 * magnozy-be refuse go-live. The form keeps the owner's choice, so changing back shows it again.
 */
function shownSwitches(
  values: Pick<BuilderValues, 'triggerType'> & StartSwitches,
): StartSwitches {
  const { triggerType } = values;
  return {
    helloOn: values.helloOn && hasHelloStep(triggerType),
    publicReplyOn: values.publicReplyOn && hasPublicReplyStep(triggerType),
    hideComment: values.hideComment && hasHideCommentSwitch(triggerType),
  };
}

/**
 * Pure: whether an option is on that the start never shows — stored by an older save. The next
 * save turns it off, so go-live saves first.
 */
export function hasHiddenOption(
  values: Pick<BuilderValues, 'triggerType'> & StartSwitches,
): boolean {
  const shown = shownSwitches(values);
  return (
    shown.helloOn !== values.helloOn ||
    shown.publicReplyOn !== values.publicReplyOn ||
    shown.hideComment !== values.hideComment
  );
}

/**
 * Pure: the target as its scope uses it (contract C1, bug 17) — a post only for "One post", a story
 * only for one story of a story reply, dates only for a date range; a pick left from another
 * scope stays in the form and is not sent. "Next post" (and a stored next Live) sends the post
 * `stored` already holds for it, since changing it (to none included) answers `409
 * next_post_already_linked`. A stored "from this post on" sends its post; magnozy-be sets its date.
 */
function targetOf(
  values: BuilderValues,
  stored: BuilderValues | null,
): Pick<
  AutomationWriteBody,
  | 'target_instagram_media_id'
  | 'target_instagram_story_id'
  | 'target_starts_at'
  | 'target_ends_at'
> {
  const scope = values.targetScope;
  const isStory = values.triggerType === 'story_reply';
  const isNext = scope === 'next' || scope === 'next_live';
  const storedNextId = stored?.targetScope === scope ? stored.targetMediaId : '';
  const usesPost = scope === 'from_post' || (scope === 'specific' && !isStory);
  const pickedId = usesPost ? values.targetMediaId.trim() : '';
  return {
    target_instagram_media_id: (isNext ? storedNextId : pickedId) || null,
    target_instagram_story_id:
      (scope === 'specific' && isStory && values.targetStoryId.trim()) || null,
    target_starts_at: scope === 'between' ? fromLocalInput(values.targetStartsAt) : null,
    target_ends_at: scope === 'between' ? fromLocalInput(values.targetEndsAt) : null,
  };
}

/**
 * Pure: the writable body of the values. `steps` are the saved ones: versions after the
 * first, the hello's wait and nudge, and any message kind the builder does not edit are
 * written back unchanged. The hello, the public reply and "Hide their comment" are on
 * only for a start that shows them; their words are kept either way. `stored` are the saved
 * automation's values (`null` for a draft not saved yet), for the post a "next post" target
 * already holds.
 */
export function toWriteBody(
  values: BuilderValues,
  saved: Record<string, unknown>,
  stored: BuilderValues | null = null,
): AutomationWriteBody {
  const hello = recordOf(saved.hello);
  const follow = recordOf(saved.follow);
  const shown = shownSwitches(values);
  const steps: Loose = {
    ...saved,
    hello: {
      ...hello,
      on: shown.helloOn,
      versions: withFirstVersion(hello, {
        text: values.helloText,
        buttons: values.helloButtons.map((button) =>
          button.action === 'link'
            ? { title: button.title, action: 'link', url: button.url }
            : { title: button.title, action: 'next' },
        ),
      }),
    },
    follow: {
      on: values.followOn,
      versions: withFirstVersion(follow, {
        text: values.followText,
        profile_button_title: values.followVisit,
        following_button_title: values.followConfirm,
      }),
    },
    email: { on: values.emailOn, wordings: values.emailWordings },
    phone: { on: values.phoneOn, wordings: values.phoneWordings },
    messages: values.messages.map(messageToWire),
    tags: { on: values.tags.length > 0, list: values.tags, when: 'sent' },
  };
  return {
    name: values.name.trim(),
    trigger_type: values.triggerType,
    also_start_from: alsoStartFor(values.triggerType, values.alsoStartFrom),
    default_reply_mode: defaultReplyModeOf(values),
    target_scope: values.targetScope,
    ...targetOf(values, stored),
    keywords: values.answersAnything ? [] : values.keywords,
    keyword_match: values.answersAnything ? 'any' : values.keywordMode,
    starter_questions: values.starterQuestions,
    ref_code: values.refCode.trim() || null,
    is_hide_comment_after_direct_message_enabled: shown.hideComment,
    active_starts_at: values.windowOn ? fromLocalInput(values.windowStart) : null,
    active_ends_at: values.windowOn ? fromLocalInput(values.windowEnd) : null,
    is_public_reply_enabled: shown.publicReplyOn,
    public_reply_texts: values.publicReplies,
    is_public_reply_mention_enabled: values.mentionOn,
    is_reply_like_person_enabled: values.humanOn,
    // The API types steps by its own union; the shape above follows magnozy-be's `automation-steps.dto.ts`.
    steps: steps as AutomationWriteBody['steps'],
  };
}
