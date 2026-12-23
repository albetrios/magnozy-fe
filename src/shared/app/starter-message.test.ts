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

type Template = { you: string; freebie?: string };
/** Every language's onboarding templates: what the first automation writes for each goal. */
const templates = Object.entries(
  import.meta.glob<{
    templates: Record<'comments' | 'email' | 'sell' | 'support', Template>;
  }>('/src/locales/*/onboarding.json', { eager: true, import: 'default' }),
).map(([path, copy]) => [path.split('/')[3] ?? path, copy.templates] as const);

describe('promisesButton', () => {
  it('covers all eleven languages', () => {
    expect(seeds).toHaveLength(11);
    expect(templates).toHaveLength(11);
  });

  // A translated starter message needs its button sentence in STARTER_BUTTON_SENTENCES.
  it.each(seeds)('knows the starter message of %s', (_, message) => {
    expect(promisesButton(message)).toBe(true);
  });

  // Each promise a goal's words make belongs in STARTER_BUTTON_SENTENCES too.
  it.each(templates)('tells the onboarding goals that promise one in %s', (_, goals) => {
    expect(promisesButton(goals.comments.you)).toBe(true);
    expect(promisesButton(goals.sell.you)).toBe(true);
    expect(promisesButton(goals.email.you)).toBe(false);
    expect(promisesButton(goals.email.freebie ?? '')).toBe(false);
    expect(promisesButton(goals.support.you)).toBe(false);
  });

  it('knows it with the first half rewritten, its case, spaces and full stop changed', () => {
    expect(promisesButton('Your guide! Tap the button below to open it.')).toBe(true);
    expect(promisesButton('Guide\n\ntap the  button\u00a0below to open it')).toBe(true);
  });

  it('leaves the owner’s own words alone', () => {
    expect(promisesButton('Here is the link: https://a.com')).toBe(false);
    expect(promisesButton('Tap the heart below this message')).toBe(false);
    expect(promisesButton('Like it? Tap below. https://a.com')).toBe(false);
    expect(promisesButton('Tap to shop: https://a.com')).toBe(false);
    expect(promisesButton('')).toBe(false);
  });
});

describe('missingStarterLink', () => {
  const starter = { text: STARTER, hasLink: false };
  it('names the message that promises a button and has none', () => {
    const start = { isCommentStart: false, helloOn: false };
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
    const start = { isCommentStart: true, messages: [starter] };
    expect(missingStarterLink({ ...start, helloOn: false })?.canAddLink).toBe(false);
    expect(missingStarterLink({ ...start, helloOn: true })?.canAddLink).toBe(true);
  });
});
