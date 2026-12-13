import { describe, expect, it } from 'vitest';

import { tryMatch } from './try-it.model.ts';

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
});
