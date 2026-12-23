import { describe, expect, it } from 'vitest';

import { fillTheirName } from './edit.name.ts';

describe('fillTheirName', () => {
  it('puts the name in place of every token, as plain text', () => {
    expect(fillTheirName('Hi {name}, {name}!', 'Sunny')).toBe('Hi Sunny, Sunny!');
    expect(fillTheirName('Hi {name}', "$&$'")).toBe("Hi $&$'");
  });

  it('keeps a text without the token', () => {
    expect(fillTheirName('Sent you a DM', 'Sunny')).toBe('Sent you a DM');
  });
});
