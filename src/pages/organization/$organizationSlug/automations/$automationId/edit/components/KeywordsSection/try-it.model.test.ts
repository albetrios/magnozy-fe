import { describe, expect, it } from 'vitest';

import { CLOSE_MATCH_MIN_LETTERS, tryMatch } from './try-it.model.ts';

describe('tryMatch', () => {
  it('finds a keyword inside the message', () => {
    expect(tryMatch('Link please 🙏', ['link', 'price'], 'similar')).toBe('link');
  });

  it('catches a close spelling when similar', () => {
    expect(tryMatch('whats the prise', ['price'], 'similar')).toBe('price');
    expect(tryMatch('whats the prise', ['price'], 'contains')).toBeNull();
  });

  it('needs the whole message when exact', () => {
    expect(tryMatch('price', ['price'], 'exact')).toBe('price');
    expect(tryMatch('the price', ['price'], 'exact')).toBeNull();
  });

  it('says nothing for an empty try', () => {
    expect(tryMatch('  ', ['price'], 'similar')).toBeNull();
  });

  // Round 2 #17: magnozy-be allows one wrong letter only in a word of 5+ letters
  // (AUTOMATION_KEYWORD_CLOSE_MATCH_MIN_LETTERS); Try it allowed it from 4.
  it('allows one wrong letter from 5 letters, as the server does', () => {
    expect(CLOSE_MATCH_MIN_LETTERS).toBe(5);
    expect(tryMatch('deel', ['deal'], 'similar')).toBeNull();
    expect(tryMatch('lnk', ['link'], 'similar')).toBeNull();
    expect(tryMatch('manu', ['menu'], 'similar')).toBeNull();
    expect(tryMatch('cod', ['code'], 'similar')).toBeNull();
    expect(tryMatch('guida', ['guide'], 'similar')).toBe('guide');
    expect(tryMatch('send the gide', ['guide'], 'similar')).toBe('guide');
    expect(tryMatch('guidance', ['guide'], 'similar')).toBeNull();
  });

  it('counts letters by code point, not UTF-16 unit', () => {
    // "𝒶𝒷𝒸𝒹" is four letters (eight UTF-16 units): no one-letter allowance.
    expect(tryMatch('𝒶𝒷𝒸𝓍', ['𝒶𝒷𝒸𝒹'], 'similar')).toBeNull();
  });

  it('matches a keyword of several words together and in order', () => {
    expect(tryMatch('send me the price list', ['price list'], 'similar')).toBe(
      'price list',
    );
    expect(tryMatch('send me the prise list', ['price list'], 'similar')).toBe(
      'price list',
    );
    expect(tryMatch('list the price', ['price list'], 'similar')).toBeNull();
  });

  it('folds case, Unicode form and the emoji variation selector on both sides', () => {
    expect(tryMatch('CAFE\u0301 menu', ['café'], 'contains')).toBe('café');
    expect(tryMatch('love it ❤️', ['❤'], 'contains')).toBe('❤');
    expect(tryMatch('❤', ['❤️'], 'exact')).toBe('❤️');
  });

  it('trims punctuation, symbols and space around an exact match', () => {
    expect(tryMatch('  Price!! ', ['price'], 'exact')).toBe('price');
    expect(tryMatch('price 😊', ['price'], 'exact')).toBe('price');
    expect(tryMatch('🔥', ['🔥'], 'exact')).toBe('🔥');
    expect(tryMatch('🔥🔥', ['🔥'], 'exact')).toBeNull();
  });

  it('prefers a keyword as written over a close one', () => {
    expect(tryMatch('guida and price', ['guide', 'price'], 'similar')).toBe('price');
  });
});
