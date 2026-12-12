import type { Tone } from '@/shared/api/app/app-schema.ts';
import { toneForLabel } from '@/shared/app/app-tone-label.ts';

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

/** Each tag's tone, by name: its colour when the catalog gives one, else its name's hash. */
export function tagToneMap(tags: readonly ContactTag[]): Map<string, Tone> {
  const tones = new Map<string, Tone>();
  for (const tag of tags)
    tones.set(tag.tag, tag.color ? TAG_TONES[tag.color] : toneForLabel(tag.tag));
  return tones;
}

/** One tag's tone from the map, else its name's hash. */
export function toneOfTag(tones: ReadonlyMap<string, Tone>, tag: string): Tone {
  return tones.get(tag) ?? toneForLabel(tag);
}

/** A typed tag as meepzo-be keeps it: trimmed, lower-cased, a comma read as a space. */
export function normalizeTag(raw: string): string {
  return raw.replace(/,/g, ' ').trim().toLowerCase().slice(0, 50);
}
