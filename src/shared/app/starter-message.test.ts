import { describe, expect, it } from 'vitest';

import {
  brokenLinkPromise,
  type CheckedPromises,
  holdsLink,
  missingStarterLink,
  promisesButton,
} from './starter-message.ts';

const STARTER = "Here's the link you asked for 🎁 Tap the button below to open it.";

/** Every language's starter message, as a fresh draft of that language is seeded with. */
const seeds = Object.entries(
  import.meta.glob<{
    seed: Record<'message' | 'helloText' | 'helloButton' | 'followText', string>;
  }>('/src/locales/*/automationBuilder.json', { eager: true, import: 'default' }),
).map(([path, copy]) => [path.split('/')[3] ?? path, copy.seed] as const);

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
  it.each(seeds)('knows the starter message of %s', (_, { message }) => {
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

describe('brokenLinkPromise (#24)', () => {
  const checked = (over: Partial<CheckedPromises> = {}): CheckedPromises => ({
    helloOn: true,
    helloText: 'Welcome!',
    helloButtons: [{ title: 'Yes please', action: 'next' }],
    followOn: false,
    followText: '',
    messages: [{ text: 'Thanks for asking!', hasLink: false }],
    ...over,
  });

  // A translated hello or follow request needs its words in the lists of starter-message.ts.
  it.each(seeds)('knows the ready-made hello and follow request of %s', (_, seed) => {
    const button = { title: seed.helloButton, action: 'next' as const };
    expect(brokenLinkPromise(checked({ helloText: seed.helloText }))).toBe('hello');
    expect(brokenLinkPromise(checked({ helloButtons: [button] }))).toBe('hello');
    const follow = { followOn: true, followText: seed.followText };
    expect(brokenLinkPromise(checked(follow))).toBe('follow');
  });

  const readyMade = {
    helloText: "Hey there!\nTap below and I'll send the link in a sec ✨",
    helloButtons: [{ title: 'Send me the link', action: 'next' as const }],
    followText: 'Follow us first to unlock the link 👀',
  };

  it('is kept by a link in any message, as a button or typed', () => {
    const first = { text: 'Hi', hasLink: false };
    for (const kept of [
      { text: 'Hi', hasLink: true },
      { text: null, hasLink: true },
      { text: 'Here: HTTPS://a.com/guide', hasLink: false },
      { text: 'https://a.com'.replace('s:', ':'), hasLink: false },
    ])
      expect(
        brokenLinkPromise(
          checked({ ...readyMade, followOn: true, messages: [first, kept] }),
        ),
      ).toBeNull();
    const empty = [{ text: 'https:// is missing', hasLink: false }];
    expect(brokenLinkPromise(checked({ ...readyMade, messages: empty }))).toBe('hello');
  });

  it('lets a hello that holds the link itself keep its own promise only', () => {
    const link = { title: 'Open it', action: 'link' as const };
    const helloButtons = [...readyMade.helloButtons, link];
    const withButton = checked({ ...readyMade, helloButtons });
    expect(brokenLinkPromise(withButton)).toBeNull();
    expect(brokenLinkPromise({ ...withButton, followOn: true })).toBe('follow');
    const helloText = `${readyMade.helloText} https://a.com`;
    expect(brokenLinkPromise(checked({ ...readyMade, helloText }))).toBeNull();
  });

  it('leaves a step that is off and the owner’s own words alone', () => {
    expect(brokenLinkPromise(checked({ ...readyMade, helloOn: false }))).toBeNull();
    const own = {
      helloText: 'Tap below and I will send the link',
      helloButtons: [{ title: 'Send me the link now', action: 'next' as const }],
      followOn: true,
      followText: 'Follow us to get the link',
    };
    expect(brokenLinkPromise(checked(own))).toBeNull();
  });
});

describe('holdsLink', () => {
  it('finds an address in a card or a text, not in the rest of a message', () => {
    const card = { image_upload_id: 'upl_a', title: 'Guide' };
    expect(holdsLink({ kind: 'cards', cards: [card] })).toBe(false);
    expect(holdsLink({ kind: 'cards', cards: [{ ...card, url: 'https://a.com' }] })).toBe(
      true,
    );
    expect(holdsLink('https://')).toBe(false);
    expect(holdsLink(null)).toBe(false);
  });
});
