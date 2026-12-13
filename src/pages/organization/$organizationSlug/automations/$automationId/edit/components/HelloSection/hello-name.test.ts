import { describe, expect, it } from 'vitest';

import { withTheirName } from './hello-name.ts';

describe('withTheirName', () => {
  it('follows a greeting', () => {
    expect(withTheirName('Hey there! Thanks')).toBe('Hey {name}! Thanks');
    expect(withTheirName('hi, welcome')).toBe('hi {name}, welcome');
  });

  it('goes in front otherwise', () => {
    expect(withTheirName('Thanks for asking')).toBe('{name}, Thanks for asking');
  });

  it('refuses a second name', () => {
    expect(withTheirName('Hey {name}!')).toBeNull();
  });
});
