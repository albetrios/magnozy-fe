/**
 * The words of our own starter messages that promise a button: the builder's (`seed.message` in
 * `automationBuilder.json`), then onboarding's comments and sell goals (`templates.*.you` in
 * `onboarding.json`). Each stands in every language it was ever written in — a draft may have been
 * started in another language than the reader's. Text to compare with, never shown. A test holds
 * each language's files to this list: a new wording is added here, and the old one stays, since
 * stored drafts still hold it. Onboarding's stand whole: "Tap below" alone can be the owner's own.
 */
const STARTER_BUTTON_SENTENCES: readonly string[] = [
  'Tap the button below to open it',
  "Here's the link you asked for! Tap below",
  "Here are today's prices. Tap to shop",
];

const comparable = (text: string) =>
  text.normalize('NFC').replaceAll(/\s+/g, ' ').toLowerCase();

/**
 * Pure: whether a message still says the starter's promise of a button — for the builder's also when only
 * the rest of it was rewritten. The owner's own words never count.
 */
export function promisesButton(text: string): boolean {
  const said = comparable(text);
  return STARTER_BUTTON_SENTENCES.some((sentence) => said.includes(comparable(sentence)));
}

/** One message as the check reads it: its text (`null` for a kind without one) and its links. */
export interface CheckedMessage {
  text: string | null;
  hasLink: boolean;
}

/** The message that promises a button it does not have. */
export interface MissingStarterLink {
  /** Its number, from 1. */
  n: number;
  /** `false` on a comment start with the hello off: that one message must be plain text. */
  canAddLink: boolean;
}

/**
 * Pure: the first message that promises the starter's button and has no link button, or `null`
 * (#16). The builder and the list refuse to go live with one, and onboarding asks for the link first;
 * magnozy-be does not check it.
 */
export function missingStarterLink({
  isCommentStart,
  helloOn,
  messages,
}: {
  isCommentStart: boolean;
  helloOn: boolean;
  messages: readonly CheckedMessage[];
}): MissingStarterLink | null {
  const index = messages.findIndex(
    ({ text, hasLink }) => text !== null && !hasLink && promisesButton(text),
  );
  if (index === -1) return null;
  return {
    n: index + 1,
    canAddLink: helloOn || !isCommentStart,
  };
}

/**
 * The words of our ready-made hello, its button and our ready-made follow request that promise a
 * link (`seed.helloText`, `seed.helloButton`, `seed.followText` in `automationBuilder.json`; onboarding's
 * drafts carry the same hello) — kept in every wording, as {@link STARTER_BUTTON_SENTENCES} is.
 */
const HELLO_LINK_SENTENCES: readonly string[] = [
  "Tap below and I'll send the link in a sec",
];
const HELLO_LINK_BUTTONS: readonly string[] = ['Send me the link'];
const FOLLOW_LINK_SENTENCES: readonly string[] = ['Follow us first to unlock the link'];

const TYPED_LINK = /https?:\/\/[^\s"\\]/i;

/** Pure: whether a message, as stored, holds a web address anywhere: a button, a card or its text. */
export function holdsLink(message: unknown): boolean {
  return TYPED_LINK.test(JSON.stringify(message));
}

const says = (text: string, sentences: readonly string[]) =>
  sentences.some((sentence) => comparable(text).includes(comparable(sentence)));

/** The hello, the follow request and the messages as {@link brokenLinkPromise} reads them. */
export interface CheckedPromises {
  /** On, and the way to start has the hello step: a hidden hello is never sent. */
  helloOn: boolean;
  helloText: string;
  helloButtons: readonly { title: string; action: 'next' | 'link' }[];
  followOn: boolean;
  followText: string;
  messages: readonly CheckedMessage[];
}

/**
 * Pure: the ready-made step that still promises a link no message gives (#16, #24), or `null`. A link
 * button or an address typed in a text both give one; the hello also keeps its own promise when it
 * holds the link itself. The owner's own words never count.
 */
export function brokenLinkPromise(checked: CheckedPromises): 'hello' | 'follow' | null {
  if (checked.messages.some(({ text, hasLink }) => hasLink || holdsLink(text)))
    return null;
  const { helloText, helloButtons } = checked;
  const helloPromises =
    checked.helloOn &&
    !holdsLink(helloText) &&
    helloButtons.every(({ action }) => action === 'next') &&
    (says(helloText, HELLO_LINK_SENTENCES) ||
      helloButtons.some(({ title }) =>
        HELLO_LINK_BUTTONS.some((own) => comparable(own) === comparable(title.trim())),
      ));
  if (helloPromises) return 'hello';
  return checked.followOn && says(checked.followText, FOLLOW_LINK_SENTENCES)
    ? 'follow'
    : null;
}
