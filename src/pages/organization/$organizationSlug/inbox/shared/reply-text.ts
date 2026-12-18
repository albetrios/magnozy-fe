/**
 * How magnozy-be reads whether a team reply shows anything at all, mirrored so the composer
 * refuses what the server would before it is sent. Its length in UTF-8 bytes is
 * `utf8ByteLength` in `@/lib/utf8-byte-length.ts`.
 */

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
 * answers such a reply with "Write a message first" — except U+0000, which magnozy-be refuses
 * on its own (`hasNulCharacter`), so its `isBlankText` never calls a NUL blank while this one
 * does. One visible character anywhere makes the text not blank, and its invisible characters
 * stay (the joiner inside a 👩‍💻 emoji).
 */
export function isBlankText(text: string): boolean {
  return BLANK_TEXT_PATTERN.test(text);
}
