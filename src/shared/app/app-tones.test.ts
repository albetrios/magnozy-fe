import { describe, expect, it } from 'vitest';

import { SECTION_VALUES, TONE_VALUES } from '@/shared/api/app/app-schema.ts';

import { PICKED_HALO, SECTION_TONES, TONE_CLASSES } from './app-tones.ts';

describe('tones', () => {
  it('gives every section a tone', () => {
    for (const section of SECTION_VALUES) {
      expect(TONE_VALUES).toContain(SECTION_TONES[section]);
    }
  });

  it('spells every class as a literal for its own tone', () => {
    for (const tone of TONE_VALUES) {
      for (const value of Object.values(TONE_CLASSES[tone])) {
        expect(value).toContain(`tone-${tone}`);
        expect(value).not.toContain('${');
      }
    }
  });
});

describe('list-row states', () => {
  it('tints the active row at 55% and a picked row at 70%', () => {
    for (const tone of TONE_VALUES) {
      expect(TONE_CLASSES[tone].active).toBe(`data-[selected=true]:bg-tone-${tone}/55`);
      expect(TONE_CLASSES[tone].picked).toBe(`bg-tone-${tone}/70`);
    }
  });

  it('outlines a picked badge in its tone’s edge colour and halo, never its ink', () => {
    for (const tone of TONE_VALUES) {
      const { ring, selected, selectedHover } = TONE_CLASSES[tone];
      expect(ring).toBe(
        `inset-ring-tone-${tone}-edge ring-1 ring-[color:var(--tw-inset-ring-color)]`,
      );
      expect(selected).toBe(
        `inset-ring-[1.5px] inset-ring-tone-${tone}-edge ${PICKED_HALO}`,
      );
      expect(selectedHover).toBe(`inset-ring-tone-${tone}-edge hover:inset-ring`);
      for (const value of [ring, selected, selectedHover]) {
        expect(value).not.toContain('-foreground');
      }
    }
  });

  it('draws a row’s inline-start status edge in the tone’s ink (preset.md:192), or its dot', () => {
    for (const tone of TONE_VALUES) {
      expect(TONE_CLASSES[tone].edge).toBe(`border-s-tone-${tone}-foreground`);
      expect(TONE_CLASSES[tone].edgeDot).toBe(`border-s-tone-${tone}-dot`);
    }
  });
});
