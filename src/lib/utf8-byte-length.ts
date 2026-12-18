/*
 * How long a text is in UTF-8 bytes — the unit magnozy-be measures message text in
 * (`Buffer.byteLength(text, 'utf8')`): a team reply in the inbox, and an automation's text
 * message without buttons. Counting characters instead lets a Gujarati or Hindi message
 * through that the server refuses (bug #55).
 */

const ENCODER = new TextEncoder();

/**
 * The text's length in UTF-8 bytes: 1 for a Latin letter, 3 for a Gujarati or Hindi letter
 * ('ક'), 4 for most emoji. Never less than the text's `length` in characters, so a
 * character `maxLength` set to a byte limit never blocks what the server takes.
 */
export function utf8ByteLength(text: string): number {
  return ENCODER.encode(text).length;
}
