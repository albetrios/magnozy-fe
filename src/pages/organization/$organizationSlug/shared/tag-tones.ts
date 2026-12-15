import type { Tone } from '@/shared/api/app/app-schema.ts';

/**
 * One tag, one colour — everywhere it shows (D121): the audience table, the
 * contact drawer and Manage tags, the inbox contact strip and the broadcast
 * editor's tag picker all tone a tag here. It lives in the organization
 * island so its child islands (audience, inbox, broadcasts) share it.
 */

/** magnozy-be's tag colours (`CONTACT_TAG_COLORS`). */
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

/** A tag as the colour helpers read it: its name and the colour picked for it, if any. */
export type ColoredTag = { tag: string; color?: TagColor | null };

/**
 * magnozy-be's ten tag colours onto the palette's tones (the swatches of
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
 * butter, blush, sky) as magnozy-be colours.
 */
export const TAG_SWATCHES: readonly TagColor[] = [
  'indigo',
  'teal',
  'yellow',
  'pink',
  'blue',
];

/**
 * A tag with no colour picked (none, or magnozy-be's default grey) takes one of
 * the swatches by its name, so every tag reads in a colour (the prototype
 * gives each tag its own) and the same one everywhere.
 */
export function defaultTagColor(name: string): TagColor {
  let sum = 0;
  for (const char of name) sum += char.codePointAt(0) ?? 0;
  return TAG_SWATCHES[sum % TAG_SWATCHES.length] ?? 'indigo';
}

/** The colour a tag shows: its picked colour, else its name's swatch. */
export function effectiveTagColor(tag: ColoredTag): TagColor {
  return tag.color && tag.color !== 'gray' ? tag.color : defaultTagColor(tag.tag);
}

/** One tag's tone: its picked colour, else its name's swatch. */
export function tagTone(tag: ColoredTag): Tone {
  return TAG_TONES[effectiveTagColor(tag)];
}

/** Each tag's tone, by name: its picked colour, else its name's swatch. */
export function tagToneMap(tags: readonly ColoredTag[]): Map<string, Tone> {
  const tones = new Map<string, Tone>();
  for (const tag of tags) tones.set(tag.tag, tagTone(tag));
  return tones;
}

/** One tag's tone from the map, else its name's swatch. */
export function toneOfTag(tones: ReadonlyMap<string, Tone>, tag: string): Tone {
  return tones.get(tag) ?? tagTone({ tag });
}
