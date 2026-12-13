import { fixtureSegmentIdOf, fixtureSegmentTree } from './broadcast-audience-fallback.ts';
import { audienceOf, tagsTree, WHOLE_AUDIENCE } from './broadcast-status.ts';
import type { BroadcastDraft, SendPlan } from './broadcasts-api.ts';
import {
  type Broadcast,
  BROADCAST_MESSAGES_MAX,
  type BroadcastMessage,
  type LinkButton,
} from './broadcasts-contracts.ts';

/** Who gets it (broadcast-editor.md › Step 1). */
export type AudienceChoice = 'whole' | 'segment' | 'tags';

/** When it goes out (› Step 3). */
export type TimingChoice = 'now' | 'scheduled' | 'open';

/** The waits a later message may take, in minutes (their keys name the copy). */
export const MESSAGE_WAITS = [
  { minutes: 1, key: 'minute' },
  { minutes: 5, key: 'fiveMinutes' },
  { minutes: 60, key: 'hour' },
  { minutes: 1440, key: 'day' },
] as const;

/** The days a "when their chat opens" broadcast may wait (BC10: 1–7). */
export const OPEN_WAIT_DAYS = [1, 2, 3, 4, 5, 6, 7] as const;

/** The most link buttons one text message carries (Instagram's button template). */
export const LINKS_MAX = 3;

/** The longest text message Instagram sends. */
export const MESSAGE_MAX_CHARACTERS = 1000;

/** The furthest ahead a send may be scheduled (BC10). */
const SCHEDULE_MAX_DAYS = 30;

/** One text message in the editor. */
export interface EditorMessage {
  text: string;
  buttons: LinkButton[];
  /** The wait before it — the first message's is always 0. */
  waitMinutes: number;
  /** A message of another kind the broadcast already holds, kept as it is. */
  original: BroadcastMessage | null;
  /**
   * A picture over the text (the card's image tool), as a local preview.
   * REPLACE_WITH_API: POST /api/v1/app/broadcasts/media (multipart) → { media_id, url },
   * then a `kind: 'image'` message before the text — meepzo-be's broadcast
   * messages take text only, so a picture is not saved yet.
   */
  image?: { url: string; name: string } | null;
}

/** The editor's form values. */
export interface EditorValues {
  name: string;
  audience: AudienceChoice;
  segmentId: string;
  tags: string[];
  skipInAutomation: boolean;
  messages: EditorMessage[];
  timing: TimingChoice;
  /** `YYYY-MM-DD` in the device's time zone. */
  date: string;
  /** `HH:mm`. */
  time: string;
  days: number;
}

/** A fresh text message. */
export function blankMessage(waitMinutes = 0): EditorMessage {
  return { text: '', buttons: [], waitMinutes, original: null };
}

/** The editor's opening values for a new broadcast (prototype `bcBlank`). */
export function blankValues(): EditorValues {
  return {
    name: '',
    audience: 'whole',
    segmentId: '',
    tags: [],
    skipInAutomation: true,
    messages: [blankMessage()],
    timing: 'now',
    date: '',
    time: '10:00',
    days: 3,
  };
}

/** `YYYY-MM-DD` and `HH:mm` of an instant, in the device's time zone. */
export function localDateTime(iso: string): { date: string; time: string } {
  const at = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, '0');
  return {
    date: `${String(at.getFullYear())}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`,
    time: `${pad(at.getHours())}:${pad(at.getMinutes())}`,
  };
}

/** The editor's values for a saved broadcast (its own name, or "Copy of …"). */
export function valuesOf(broadcast: Broadcast, name = broadcast.name): EditorValues {
  const fixtureSegmentId = fixtureSegmentIdOf(broadcast.conditions);
  const audience: ReturnType<typeof audienceOf> =
    !broadcast.segment_id && fixtureSegmentId
      ? { kind: 'segment', segmentId: fixtureSegmentId }
      : audienceOf(broadcast);
  const messages = broadcast.messages.map<EditorMessage>((message) =>
    message.kind === 'text'
      ? {
          text: message.text ?? '',
          buttons: message.buttons ?? [],
          waitMinutes: message.wait_minutes,
          original: null,
        }
      : { text: '', buttons: [], waitMinutes: message.wait_minutes, original: message },
  );
  const blank = blankValues();
  const scheduled = broadcast.scheduled_at ? localDateTime(broadcast.scheduled_at) : null;
  let timing: TimingChoice = 'now';
  if (broadcast.status === 'scheduled') timing = 'scheduled';
  if (broadcast.status === 'waiting_for_chats') timing = 'open';
  return {
    ...blank,
    name,
    audience:
      audience.kind === 'segment' || audience.kind === 'tags' ? audience.kind : 'whole',
    segmentId: audience.kind === 'segment' ? audience.segmentId : '',
    tags: audience.kind === 'tags' ? audience.tags : [],
    skipInAutomation: broadcast.skip_in_automation,
    messages:
      messages.length > 0 ? messages.slice(0, BROADCAST_MESSAGES_MAX) : blank.messages,
    timing,
    date: scheduled?.date ?? '',
    time: scheduled?.time ?? blank.time,
  };
}

/** A message as meepzo-be stores it; empty link buttons are left out. */
function messageOf(message: EditorMessage, index: number): BroadcastMessage {
  const wait = index === 0 ? 0 : message.waitMinutes;
  if (message.original) return { ...message.original, wait_minutes: wait };
  const buttons = message.buttons.filter(
    (button) => button.title.trim() || button.url.trim(),
  );
  return {
    kind: 'text',
    wait_minutes: wait,
    text: message.text.trim(),
    ...(buttons.length > 0
      ? {
          buttons: buttons.map((button) => ({
            title: button.title.trim(),
            url: button.url.trim(),
          })),
        }
      : {}),
  };
}

/** The draft body for create and update. */
export function draftOf(values: EditorValues): BroadcastDraft {
  const messages = values.messages
    .filter((message) => message.original !== null || message.text.trim() !== '')
    .map(messageOf);
  let segmentId: string | null = null;
  let conditions: BroadcastDraft['conditions'] = WHOLE_AUDIENCE;
  if (values.audience === 'segment') {
    const fixtureTree = fixtureSegmentTree(values.segmentId);
    segmentId = fixtureTree ? null : values.segmentId || null;
    conditions = fixtureTree;
  } else if (values.audience === 'tags') {
    conditions = values.tags.length > 0 ? tagsTree(values.tags) : null;
  }
  return {
    name: values.name.trim(),
    segment_id: segmentId,
    conditions,
    messages,
    skip_in_automation: values.skipInAutomation,
  };
}

/** The instant a scheduled send goes out, or `null` without a date and time. */
export function scheduledAt(values: Pick<EditorValues, 'date' | 'time'>): Date | null {
  if (!(values.date && values.time)) return null;
  const at = new Date(`${values.date}T${values.time}`);
  return Number.isNaN(at.getTime()) ? null : at;
}

/** The send body for the timing picked. */
export function sendPlanOf(values: EditorValues): SendPlan {
  if (values.timing === 'scheduled') {
    return {
      mode: 'scheduled',
      scheduled_at: (scheduledAt(values) ?? new Date()).toISOString(),
    };
  }
  if (values.timing === 'open')
    return { mode: 'when_chat_opens', open_wait_days: values.days };
  return { mode: 'now' };
}

/** Whether an address is a full https web address (https only, like the builder: reader C §2.9 #5). */
function isHttpsAddress(address: string): boolean {
  if (address.length > 2000 || /\s/u.test(address)) return false;
  try {
    const url = new URL(address);
    return url.protocol === 'https:' && url.hostname.includes('.');
  } catch {
    return false;
  }
}

/** Whether one link button is complete. */
export function isLinkValid(button: LinkButton): boolean {
  return button.title.trim() !== '' && isHttpsAddress(button.url.trim());
}

/** The editor's errors, each the key of its message (› Forms). */
export interface EditorErrors {
  name?: 'name';
  audience?: 'tags' | 'segment';
  message?: 'message';
  link?: 'link';
  when?: 'when' | 'past' | 'tooFar';
}

/** What the timing step's fields say, at `now`. */
function timingError(values: EditorValues, now: number): EditorErrors['when'] {
  if (values.timing !== 'scheduled') return undefined;
  const at = scheduledAt(values);
  if (at === null) return 'when';
  if (at.getTime() <= now) return 'past';
  if (at.getTime() > now + SCHEDULE_MAX_DAYS * 86_400_000) return 'tooFar';
  return undefined;
}

/** Every error in the values, at `now` (a send needs them all clear). */
export function editorErrors(values: EditorValues, now: number): EditorErrors {
  const errors: EditorErrors = {};
  if (values.name.trim() === '') errors.name = 'name';
  if (values.audience === 'tags' && values.tags.length === 0) errors.audience = 'tags';
  if (values.audience === 'segment' && values.segmentId === '')
    errors.audience = 'segment';
  const first = values.messages[0];
  if (!first || (first.original === null && first.text.trim() === '')) {
    errors.message = 'message';
  }
  const links = values.messages.flatMap((message) =>
    message.buttons.filter((button) => button.title.trim() || button.url.trim()),
  );
  if (links.some((button) => !isLinkValid(button))) errors.link = 'link';
  const when = timingError(values, now);
  if (when) errors.when = when;
  return errors;
}

/** Whether the errors leave a draft savable (a name, and links that are whole). */
export function canSaveDraft(errors: EditorErrors): boolean {
  return errors.name === undefined && errors.link === undefined;
}

/** The parts still missing for a send, in order (the primary's tooltip). */
export function missingParts(
  errors: EditorErrors,
): ('name' | 'audience' | 'message' | 'when')[] {
  const parts: ('name' | 'audience' | 'message' | 'when')[] = [];
  if (errors.name) parts.push('name');
  if (errors.audience) parts.push('audience');
  if (errors.message || errors.link) parts.push('message');
  if (errors.when) parts.push('when');
  return parts;
}
