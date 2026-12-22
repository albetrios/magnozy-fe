import { utf8ByteLength } from '@/lib/utf8-byte-length.ts';
import { appClockTime, appInstant, appToday } from '@/shared/api/app/app-time.ts';
import { isHttpError } from '@/shared/errors/HttpError.ts';
import { readValidationEntries } from '@/shared/errors/map-validation-errors.ts';

import { audienceOf, tagsTree, waitDaysOf, WHOLE_AUDIENCE } from './broadcast-status.ts';
import type { BroadcastDraft, SendPlan } from './broadcasts-api.ts';
import {
  type Broadcast,
  BROADCAST_MESSAGES_MAX,
  type BroadcastMessage,
  type ConditionTree,
  type LinkButton,
} from './broadcasts-contracts.ts';

/**
 * Who gets it (broadcast-editor.md › Step 1). `saved` is a stored audience the other three
 * cannot draw — a deleted segment's rules kept on a copy, or any other tree — sent back as it is.
 */
export type AudienceChoice = 'whole' | 'segment' | 'tags' | 'saved';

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

/**
 * The longest text message without link buttons, in UTF-8 bytes — magnozy-be's unit
 * (`automation.validator.ts`): a Latin letter is one, a Gujarati or Hindi letter three. Also
 * the text box's `maxLength` in characters, which never blocks what the server takes.
 */
export const MESSAGE_TEXT_MAX_BYTES = 1000;

/** The longest text of a message with link buttons, in characters (Instagram's button template). */
const MESSAGE_BUTTONS_TEXT_MAX_CHARACTERS = 640;

/** The furthest ahead a send may be scheduled (BC10). */
const SCHEDULE_MAX_DAYS = 30;

/**
 * A picture over a message's text (the card's image tool). `url` is the local object URL the
 * card and the preview show; `file` is uploaded (`message-media`) when the broadcast is saved,
 * and `uploadId` is the confirmed upload the saved `kind: 'image'` message carries.
 */
interface EditorImage {
  url: string;
  name: string;
  file: File | null;
  uploadId: string | null;
}

/** One text message in the editor. */
export interface EditorMessage {
  text: string;
  buttons: LinkButton[];
  /** The wait before it — the first message's is always 0. */
  waitMinutes: number;
  /** A message of another kind the broadcast already holds, kept as it is. */
  original: BroadcastMessage | null;
  /**
   * A picture over the text, saved as a `kind: 'image'` message just before it. A reopened
   * Picture + Text card holds its saved upload with no local `url`, shown through the upload's
   * `download_url` (`SavedPicture`); any other saved picture stays an `original` image message.
   */
  image?: EditorImage | null;
}

/** The editor's form values. */
export interface EditorValues {
  name: string;
  audience: AudienceChoice;
  segmentId: string;
  tags: string[];
  /** The stored audience tree the `saved` choice sends back untouched; `null` when there is none. */
  savedConditions: ConditionTree | null;
  skipInAutomation: boolean;
  messages: EditorMessage[];
  timing: TimingChoice;
  /** `YYYY-MM-DD` in the viewer's time zone (`viewerTimeZone`), as every screen shows it (bug 2). */
  date: string;
  /** `HH:mm` in the same zone. */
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
    savedConditions: null,
    skipInAutomation: true,
    messages: [blankMessage()],
    timing: 'now',
    date: '',
    time: '10:00',
    days: 3,
  };
}

/**
 * The editor's audience for a saved broadcast. A tree no card draws is kept as the `saved`
 * choice; no audience at all opens on the segment card with nothing picked, so Save asks for one
 * — never "Whole audience" by default (#66).
 */
function audienceValuesOf(
  broadcast: Broadcast,
): Pick<EditorValues, 'audience' | 'segmentId' | 'tags' | 'savedConditions'> {
  const audience = audienceOf(broadcast);
  const none = { segmentId: '', tags: [], savedConditions: null };
  switch (audience.kind) {
    case 'whole':
      return { ...none, audience: 'whole' };
    case 'segment':
      return { ...none, audience: 'segment', segmentId: audience.segmentId };
    case 'tags':
      return { ...none, audience: 'tags', tags: audience.tags };
    case 'custom':
      return { ...none, audience: 'saved', savedConditions: broadcast.conditions };
    default:
      return { ...none, audience: 'segment' };
  }
}

/**
 * The days a "when their chat opens" broadcast was saved with (at most 7); the default for any
 * other timing, or when it names no end (#71).
 */
function openWaitDaysOf(broadcast: Broadcast, timing: TimingChoice, fallback: number) {
  const waited = waitDaysOf(broadcast);
  if (timing !== 'open' || waited === 0) return fallback;
  return Math.min(Math.max(...OPEN_WAIT_DAYS), waited);
}

/**
 * The upload of a picture as one Picture + Text card saves it — an image message with its upload
 * and nothing else (no `versions`, no `condition`) — else `null`.
 */
function cardPictureUploadId(message: BroadcastMessage): string | null {
  const uploadId = savedPictureUploadId(message);
  if (uploadId === null) return null;
  return message.versions === undefined && message.condition === undefined
    ? uploadId
    : null;
}

/**
 * The editor's cards for stored messages. A picture saved from one Picture + Text card is two
 * stored messages — the picture with the card's wait, then its text with none — and reopens as
 * that one card again (#75); every other message is a card of its own, as stored.
 */
function cardsOf(stored: readonly BroadcastMessage[]): EditorMessage[] {
  const [message, next] = stored;
  if (message === undefined) return [];
  const uploadId = cardPictureUploadId(message);
  if (uploadId !== null && next?.kind === 'text' && next.wait_minutes === 0) {
    const card: EditorMessage = {
      ...cardOf(next),
      waitMinutes: message.wait_minutes,
      image: { url: '', name: '', file: null, uploadId },
    };
    return [card, ...cardsOf(stored.slice(2))];
  }
  return [cardOf(message), ...cardsOf(stored.slice(1))];
}

/** One stored message as its own card: a text to edit, or another kind kept as it is. */
function cardOf(message: BroadcastMessage): EditorMessage {
  return message.kind === 'text'
    ? {
        text: message.text ?? '',
        buttons: message.buttons ?? [],
        waitMinutes: message.wait_minutes,
        original: null,
      }
    : { text: '', buttons: [], waitMinutes: message.wait_minutes, original: message };
}

/**
 * The editor's values for a saved broadcast (its own name, or "Copy of …"), its scheduled
 * date and time as `timeZone` reads them.
 */
export function valuesOf(
  broadcast: Broadcast,
  timeZone: string,
  name = broadcast.name,
): EditorValues {
  const messages = cardsOf(broadcast.messages);
  const blank = blankValues();
  const scheduled = broadcast.scheduled_at ? new Date(broadcast.scheduled_at) : null;
  let timing: TimingChoice = 'now';
  if (broadcast.status === 'scheduled') timing = 'scheduled';
  if (broadcast.status === 'waiting_for_chats') timing = 'open';
  return {
    ...blank,
    name,
    ...audienceValuesOf(broadcast),
    skipInAutomation: broadcast.skip_in_automation,
    messages:
      messages.length > 0 ? messages.slice(0, BROADCAST_MESSAGES_MAX) : blank.messages,
    timing,
    date: scheduled ? appToday(scheduled, timeZone) : '',
    time: scheduled ? appClockTime(scheduled, timeZone) : blank.time,
    days: openWaitDaysOf(broadcast, timing, blank.days),
  };
}

/** The upload a saved `kind: 'image'` message carries, or `null` for any other message. */
export function savedPictureUploadId(message: BroadcastMessage | null): string | null {
  if (message?.kind !== 'image') return null;
  const uploadId: unknown = message.upload_id;
  return typeof uploadId === 'string' && uploadId !== '' ? uploadId : null;
}

/** Whether a card holds anything to send: a kept message, text or a picture. */
function hasContent(message: EditorMessage): boolean {
  return (
    message.original !== null || message.text.trim() !== '' || Boolean(message.image)
  );
}

/**
 * The messages magnozy-be stores for one card: its picture (a `kind: 'image'` message with the
 * card's wait), then its text right after it (no wait of its own); empty link buttons are left
 * out. A picture not uploaded yet is left out.
 */
function messagesOf(message: EditorMessage, index: number): BroadcastMessage[] {
  const wait = index === 0 ? 0 : message.waitMinutes;
  if (message.original) return [{ ...message.original, wait_minutes: wait }];
  const out: BroadcastMessage[] = [];
  const uploadId = message.image?.uploadId;
  if (uploadId) out.push({ kind: 'image', wait_minutes: wait, upload_id: uploadId });
  const text = message.text.trim();
  if (text === '') return out;
  const buttons = sentButtons(message);
  out.push({
    kind: 'text',
    wait_minutes: out.length > 0 ? 0 : wait,
    text,
    ...(buttons.length > 0
      ? {
          buttons: buttons.map((button) => ({
            title: button.title.trim(),
            url: button.url.trim(),
          })),
        }
      : {}),
  });
  return out;
}

/** The link buttons a card sends — a button with neither text nor address is left out. */
const sentButtons = (message: EditorMessage) =>
  message.buttons.filter((button) => button.title.trim() || button.url.trim());

/**
 * Whether a card's text is longer than magnozy-be takes, in its two units (as the automation
 * builder counts): with link buttons, characters against 640; without, UTF-8 bytes against
 * 1,000 — a Gujarati text of 419 letters ran to 1,139 bytes (Round 2 #1). A kept message is
 * never checked.
 */
export function isMessageTooLong(message: EditorMessage): boolean {
  if (message.original) return false;
  const text = message.text.trim();
  return sentButtons(message).length > 0
    ? text.length > MESSAGE_BUTTONS_TEXT_MAX_CHARACTERS
    : utf8ByteLength(text) > MESSAGE_TEXT_MAX_BYTES;
}

/** How many messages magnozy-be would store — a card with a picture and text is two. */
export function storedMessageCount(values: Pick<EditorValues, 'messages'>): number {
  return values.messages.filter(hasContent).reduce((count, message) => {
    if (message.original) return count + 1;
    const parts = Number(Boolean(message.image)) + Number(message.text.trim() !== '');
    return count + parts;
  }, 0);
}

/** The draft body for create and update. */
export function draftOf(values: EditorValues): BroadcastDraft {
  const messages = values.messages
    .filter(hasContent)
    .flatMap((message, index) => messagesOf(message, index));
  let segmentId: string | null = null;
  let conditions: BroadcastDraft['conditions'] = WHOLE_AUDIENCE;
  if (values.audience === 'segment') {
    segmentId = values.segmentId || null;
    conditions = null;
  } else if (values.audience === 'tags') {
    conditions = values.tags.length > 0 ? tagsTree(values.tags) : null;
  } else if (values.audience === 'saved') {
    conditions = values.savedConditions;
  }
  return {
    name: values.name.trim(),
    segment_id: segmentId,
    conditions,
    messages,
    skip_in_automation: values.skipInAutomation,
  };
}

/**
 * The instant a scheduled send goes out — its date and time read in `timeZone`, the zone the
 * summary and the list show it in — or `null` without a date and time.
 */
export function scheduledAt(
  values: Pick<EditorValues, 'date' | 'time'>,
  timeZone: string,
): Date | null {
  if (!(values.date && values.time)) return null;
  return new Date(appInstant(values.date, values.time, timeZone));
}

/** The send body for the timing picked. */
export function sendPlanOf(values: EditorValues, timeZone: string): SendPlan {
  if (values.timing === 'scheduled') {
    return {
      mode: 'scheduled',
      scheduled_at: (scheduledAt(values, timeZone) ?? new Date()).toISOString(),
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
  /** No first message, or more messages than a broadcast holds (a picture counts as one). */
  message?: 'message' | 'tooMany';
  /** A message's text is longer than magnozy-be takes ({@link isMessageTooLong}). */
  messageLength?: 'tooLong';
  link?: 'link';
  when?: 'when' | 'past' | 'tooFar';
}

/** What the timing step's fields say, at `now`. */
function timingError(
  values: EditorValues,
  now: number,
  timeZone: string,
): EditorErrors['when'] {
  if (values.timing !== 'scheduled') return undefined;
  const at = scheduledAt(values, timeZone);
  if (at === null) return 'when';
  if (at.getTime() <= now) return 'past';
  if (at.getTime() > now + SCHEDULE_MAX_DAYS * 86_400_000) return 'tooFar';
  return undefined;
}

/** Every error in the values, at `now` (a send needs them all clear). */
export function editorErrors(
  values: EditorValues,
  now: number,
  timeZone: string,
): EditorErrors {
  const errors: EditorErrors = {};
  if (values.name.trim() === '') errors.name = 'name';
  if (values.audience === 'tags' && values.tags.length === 0) errors.audience = 'tags';
  if (values.audience === 'segment' && values.segmentId === '')
    errors.audience = 'segment';
  const first = values.messages[0];
  if (!first || !hasContent(first)) {
    errors.message = 'message';
  } else if (storedMessageCount(values) > BROADCAST_MESSAGES_MAX) {
    errors.message = 'tooMany';
  }
  if (values.messages.some(isMessageTooLong)) errors.messageLength = 'tooLong';
  const links = values.messages.flatMap((message) =>
    message.buttons.filter((button) => button.title.trim() || button.url.trim()),
  );
  if (links.some((button) => !isLinkValid(button))) errors.link = 'link';
  const when = timingError(values, now, timeZone);
  if (when) errors.when = when;
  return errors;
}

/**
 * Whether the errors leave a draft savable: a name, links that are whole, at most 3 messages,
 * none too long — what magnozy-be refuses on a draft too.
 */
export function canSaveDraft(errors: EditorErrors): boolean {
  return (
    errors.name === undefined &&
    errors.link === undefined &&
    errors.message !== 'tooMany' &&
    errors.messageLength === undefined
  );
}

/** The parts still missing for a send, in order (the primary's tooltip). */
export function missingParts(
  errors: EditorErrors,
): ('name' | 'audience' | 'message' | 'when')[] {
  const parts: ('name' | 'audience' | 'message' | 'when')[] = [];
  if (errors.name) parts.push('name');
  if (errors.audience) parts.push('audience');
  if (errors.message || errors.messageLength || errors.link) parts.push('message');
  if (errors.when) parts.push('when');
  return parts;
}

/** A validation field naming a stored message: `body.messages.2.text`, `body.messages/2/text`. */
const STORED_MESSAGE_FIELD = /^(?:body\.)?messages[./](\d+)(?:[./]|$)/;

/** The card (its place in `values.messages`) that holds stored message `stored`, or `null`. */
function cardOfStoredMessage(values: Pick<EditorValues, 'messages'>, stored: number) {
  let count = 0;
  for (const [index, message] of values.messages.entries()) {
    if (!hasContent(message)) continue;
    count += storedMessageCount({ messages: [message] });
    if (stored < count) return index;
  }
  return null;
}

/**
 * magnozy-be's refusal of a save, per card: a `400` whose `errors[]` names
 * `body.messages.N.…` puts the server's line under the card that holds stored message N (a
 * card with a picture and text is two stored messages). Empty for any other error.
 */
export function messageCardErrorsOf(
  error: unknown,
  values: Pick<EditorValues, 'messages'>,
): Map<number, string> {
  const byCard = new Map<number, string>();
  if (!isHttpError(error) || error.status !== 400) return byCard;
  for (const { field, message } of readValidationEntries(error.data)) {
    const stored = STORED_MESSAGE_FIELD.exec(field)?.[1];
    if (stored === undefined) continue;
    const card = cardOfStoredMessage(values, Number(stored));
    if (card !== null && !byCard.has(card)) byCard.set(card, message);
  }
  return byCard;
}
