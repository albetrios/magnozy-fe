import type { Tone } from '@/shared/api/app/app-schema.ts';

import type { ContactTag, TagColor } from './audience-contracts.ts';

/**
 * meepzo-be's ten tag colours onto the palette's tones (the swatches of
 * Manage tags). The palette has no red or pink of its own: red and pink both
 * read as blush, blue and indigo as sky and lavender.
 */
export const TAG_TONES: Record<TagColor, Tone> = {
  gray: 'slate',
  red: 'blush',
  orange: 'peach',
  yellow: 'butter',
  green: 'sage',
  teal: 'mint',
  blue: 'sky',
  indigo: 'lavender',
  purple: 'plum',
  pink: 'blush',
};

/**
 * The design's five tag swatches (audience.md › Manage tags: lilac, mint,
 * butter, blush, sky) as meepzo-be colours.
 */
export const TAG_SWATCHES: readonly TagColor[] = [
  'indigo',
  'teal',
  'yellow',
  'pink',
  'blue',
];

/**
 * A tag with no colour picked (none, or meepzo-be's default grey) takes one of
 * the swatches by its name, so every tag reads in a colour (the prototype
 * gives each tag its own) and the same one everywhere — table, drawer, Manage tags.
 */
export function defaultTagColor(name: string): TagColor {
  let sum = 0;
  for (const char of name) sum += char.codePointAt(0) ?? 0;
  return TAG_SWATCHES[sum % TAG_SWATCHES.length] ?? 'indigo';
}

/** The colour a tag shows: its picked colour, else its name's swatch. */
export function effectiveTagColor(tag: Pick<ContactTag, 'tag' | 'color'>): TagColor {
  return tag.color && tag.color !== 'gray' ? tag.color : defaultTagColor(tag.tag);
}

/** Each tag's tone, by name: its picked colour, else its name's swatch. */
export function tagToneMap(tags: readonly ContactTag[]): Map<string, Tone> {
  const tones = new Map<string, Tone>();
  for (const tag of tags) tones.set(tag.tag, TAG_TONES[effectiveTagColor(tag)]);
  return tones;
}

/** One tag's tone from the map, else its name's swatch. */
export function toneOfTag(tones: ReadonlyMap<string, Tone>, tag: string): Tone {
  return tones.get(tag) ?? TAG_TONES[defaultTagColor(tag)];
}

/** A typed tag as meepzo-be keeps it: trimmed, lower-cased, a comma read as a space. */
export function normalizeTag(raw: string): string {
  return raw.replace(/,/g, ' ').trim().toLowerCase().slice(0, 50);
}
