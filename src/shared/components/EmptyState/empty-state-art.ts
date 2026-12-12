import type { Tone } from '@/shared/api/app/app-schema.ts';

/**
 * The two other tones each tone's art scatters as dots beside its own, so every
 * illustration carries three colours (change-empty-states, `preset.md` › Tones).
 */
export const EMPTY_STATE_ART_ACCENTS: Readonly<Record<Tone, readonly [Tone, Tone]>> = {
  butter: ['peach', 'sky'],
  lavender: ['plum', 'sky'],
  sky: ['mint', 'lavender'],
  sage: ['lime', 'sky'],
  blush: ['peach', 'lavender'],
  mint: ['sky', 'lime'],
  peach: ['butter', 'blush'],
  plum: ['lavender', 'blush'],
  lime: ['sage', 'butter'],
  slate: ['sky', 'lavender'],
  stone: ['sky', 'peach'],
};
