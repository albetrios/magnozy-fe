import { describe, expect, it } from 'vitest';

import { propertyKeyOf, propertyOptionsOf } from './audience-properties.ts';

/** magnozy-be's rules (`CONTACT_PROPERTY_KEY_PATTERN`, `CONTACT_PROPERTY_OPTION_VALUE_PATTERN`). */
const KEY_RULE = /^[a-z][a-z0-9_]{0,39}$/;
const OPTION_VALUE_RULE = /^[a-z0-9_]{1,40}$/;

describe('propertyKeyOf', () => {
  it('derives a key from a Latin label', () => {
    expect(propertyKeyOf('Plan interest!')).toBe('plan_interest');
    expect(propertyKeyOf('Café préféré')).toBe('cafe_prefere');
    expect(propertyKeyOf('2nd plan')).toBe('nd_plan');
    expect(propertyKeyOf('42')).toBe('property');
  });

  it('keys a label with no Latin letters as property, then property_2, property_3 (#51)', () => {
    expect(propertyKeyOf('સ્તર')).toBe('property');
    expect(propertyKeyOf('શહેર', new Set(['property']))).toBe('property_2');
    expect(propertyKeyOf('المدينة', new Set(['property', 'property_2']))).toBe(
      'property_3',
    );
    expect(propertyKeyOf('Plan', new Set(['plan']))).toBe('plan_2');
  });

  it('keeps a numbered key within magnozy-be’s 40 characters', () => {
    const long = 'a'.repeat(39) + ' b';
    const first = propertyKeyOf(long);
    expect(first).toBe('a'.repeat(39));
    const second = propertyKeyOf(long, new Set([first]));
    expect(second).toBe(`${'a'.repeat(38)}_2`);
    for (const key of [first, second]) expect(key).toMatch(KEY_RULE);
    // A cut that would end on `_` drops it before the number.
    expect(propertyKeyOf(`${'a'.repeat(37)} bc`, new Set([`${'a'.repeat(37)}_bc`]))).toBe(
      `${'a'.repeat(37)}_2`,
    );
  });
});

describe('propertyOptionsOf', () => {
  it('keeps each label once, in any case, and skips empty parts', () => {
    expect(propertyOptionsOf('Starter, Pro, , pro')).toEqual([
      { value: 'starter', label: 'Starter' },
      { value: 'pro', label: 'Pro' },
    ]);
  });

  it('gives an option with no Latin letters option_<position> (#51)', () => {
    expect(propertyOptionsOf('Gold, ચાંદી, સોનું')).toEqual([
      { value: 'gold', label: 'Gold' },
      { value: 'option_2', label: 'ચાંદી' },
      { value: 'option_3', label: 'સોનું' },
    ]);
    expect(propertyOptionsOf('金, 銀').map((option) => option.value)).toEqual([
      'option_1',
      'option_2',
    ]);
  });

  it('numbers two labels that make the same value', () => {
    const options = propertyOptionsOf('Gold ચાંદી, Gold સોનું, Option 2, ભાગ');
    expect(options.map((option) => option.value)).toEqual([
      'gold',
      'gold_2',
      'option_2',
      'option_4',
    ]);
    expect(options.map((option) => option.label)).toEqual([
      'Gold ચાંદી',
      'Gold સોનું',
      'Option 2',
      'ભાગ',
    ]);
    for (const option of options) expect(option.value).toMatch(OPTION_VALUE_RULE);
  });

  it('numbers a fallback value another option already took', () => {
    expect(propertyOptionsOf('Option 1, ચાંદી').map((option) => option.value)).toEqual([
      'option_1',
      'option_2',
    ]);
    expect(propertyOptionsOf('ચાંદી, Option 1').map((option) => option.value)).toEqual([
      'option_1',
      'option_1_2',
    ]);
  });
});
