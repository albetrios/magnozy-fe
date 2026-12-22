import { describe, expect, it } from 'vitest';

import { missingStarterLink, promisesButton } from './starter-message.ts';

const STARTER = "Here's the link you asked for 🎁 Tap the button below to open it.";

/** Every language's starter message, as a fresh draft of that language is seeded with. */
const seeds = Object.entries(
  import.meta.glob<{ seed: { message: string } }>(
    '/src/locales/*/automationBuilder.json',
    { eager: true, import: 'default' },
  ),
).map(([path, copy]) => [path.split('/')[3] ?? path, copy.seed.message] as const);

describe('promisesButton', () => {
  it('covers all eleven languages', () => {
    expect(seeds).toHaveLength(11);
  });

  // A translated starter message needs its button sentence in STARTER_BUTTON_SENTENCES.
  it.each(seeds)('knows the starter message of %s', (_, message) => {
    expect(promisesButton(message)).toBe(true);
  });

  it('knows it with the first half rewritten, its case, spaces and full stop changed', () => {
    expect(promisesButton('Your guide! Tap the button below to open it.')).toBe(true);
    expect(promisesButton('Guide\n\ntap the  button\u00a0below to open it')).toBe(true);
  });

  it('leaves the owner’s own words alone', () => {
    expect(promisesButton('Here is the link: https://a.com')).toBe(false);
    expect(promisesButton('Tap the heart below this message')).toBe(false);
    expect(promisesButton('')).toBe(false);
  });
});

describe('missingStarterLink', () => {
  const starter = { text: STARTER, hasLink: false };
  it('names the message that promises a button and has none', () => {
    const start = { triggerType: 'dm_keyword' as const, helloOn: false };
    expect(missingStarterLink({ ...start, messages: [starter] })).toEqual({
      n: 1,
      canAddLink: true,
    });
    expect(
      missingStarterLink({
        ...start,
        messages: [{ text: 'Hi', hasLink: false }, starter],
      }),
    ).toEqual({ n: 2, canAddLink: true });
    expect(
      missingStarterLink({ ...start, messages: [{ ...starter, hasLink: true }] }),
    ).toBeNull();
    expect(
      missingStarterLink({ ...start, messages: [{ text: null, hasLink: false }] }),
    ).toBeNull();
  });

  it('says no link can be added to a comment reply without the hello', () => {
    const start = { triggerType: 'comment' as const, messages: [starter] };
    expect(missingStarterLink({ ...start, helloOn: false })?.canAddLink).toBe(false);
    expect(missingStarterLink({ ...start, helloOn: true })?.canAddLink).toBe(true);
  });
});
