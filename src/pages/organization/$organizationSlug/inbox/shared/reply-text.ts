/**
 * How magnozy-be reads a team reply's text, mirrored so the composer refuses what the server
 * would before it is sent: its length in UTF-8 bytes, and whether it shows anything at all.
 */

const ENCODER = new TextEncoder();

/**
 * The text's length in UTF-8 bytes — the unit of magnozy-be's reply limit
 * (`Buffer.byteLength(text, 'utf8')`): 1 for a Latin letter, 3 for a Gujarati or Hindi
 * letter ('ક'), 4 for most emoji.
 */
export function utf8ByteLength(text: string): number {
  return ENCODER.encode(text).length;
}

/**
 * Whitespace (`\s`, U+FEFF included), the control characters (`\p{Cc}`), Unicode's
 * default-ignorable characters (U+200B–U+200F zero-width space, joiners and direction marks,
 * U+2060 word joiner, U+00AD soft hyphen, variation selectors, …) and U+2800 braille blank —
 * one class between anchors, so the test is linear.
 */
const BLANK_TEXT_PATTERN = /^[\s\p{Cc}\p{Default_Ignorable_Code_Point}\u2800]*$/u;

/**
 * True when `text` shows nothing to a reader: empty, or only whitespace and invisible
 * characters (three U+200B, a lone U+FEFF, U+2060). Mirrors magnozy-be's `isBlankText`, which
 * answers such a reply with "Write a message first"; one visible character anywhere makes the
 * text not blank, and its invisible characters stay (the joiner inside a 👩‍💻 emoji).
 */
export function isBlankText(text: string): boolean {
  return BLANK_TEXT_PATTERN.test(text);
}
