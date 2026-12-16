import { describe, expect, it } from 'vitest';

import i18n from '@/lib/i18n/i18n.ts';
import { SETTINGS_NS } from '@/shared/components/SettingsModal/settings.constants.ts';

import { cardName } from './card-name.ts';

const t = i18n.getFixedT('en', SETTINGS_NS);

describe('cardName', () => {
  it('writes the brand as a word with the last four digits', () => {
    expect(cardName({ brand: 'visa', last4: '4242' }, t)).toBe('Visa ending 4242');
  });

  it('falls back to "Card" when the provider sends no brand', () => {
    expect(cardName({ brand: '', last4: '0005' }, t)).toBe('Card ending 0005');
  });
});
