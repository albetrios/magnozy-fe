import { describe, expect, it } from 'vitest';

import { darkModeFor } from './appearance-api.ts';

describe('darkModeFor', () => {
  it('maps the three choices onto the account boolean', () => {
    expect(darkModeFor('light')).toBe(false);
    expect(darkModeFor('dark')).toBe(true);
    expect(darkModeFor('system')).toBeNull();
  });
});
