import { describe, expect, it } from 'vitest';

import {
  automationKeyOf,
  instagramHandleOf,
  progressOf,
  savedWorkspaceName,
  templateBodyOf,
  templateNeedsHello,
  templatePromisesButton,
  trackIndexOf,
} from './onboarding-flow.ts';

const COPY = { name: 'Auto', you: 'Here you go', freebie: 'Thanks!', words: ['link'] };

describe('onboarding-flow', () => {
  it('maps the card step onto the brand track and the progress bar (2 / 3 / 3 / 4)', () => {
    expect(trackIndexOf('connect')).toBe(1);
    expect(trackIndexOf('workspace')).toBe(2);
    expect(trackIndexOf('goal')).toBe(2);
    expect(trackIndexOf('first')).toBe(3);
    expect(
      ['connect', 'workspace', 'goal', 'first'].map((s) => progressOf(s as never)),
    ).toEqual([2, 3, 3, 4]);
  });

  it('keeps the previous workspace name for an empty draft and caps it at 40', () => {
    expect(savedWorkspaceName('   ', 'Nora')).toBe('Nora');
    expect(savedWorkspaceName('  Studio  ', 'Nora')).toBe('Studio');
    expect(savedWorkspaceName('x'.repeat(50), 'Nora')).toHaveLength(40);
  });

  it('normalizes the Instagram handle magnozy-be stores', () => {
    expect(instagramHandleOf('@Nora.Makes')).toBe('nora.makes');
    expect(instagramHandleOf('not a handle')).toBeNull();
    expect(instagramHandleOf('@')).toBeNull();
  });

  it('writes one plain text message on a comment trigger with the template words', () => {
    const body = templateBodyOf('comments', COPY, 'cha_1');
    expect(body).toMatchObject({
      name: 'Auto',
      trigger_type: 'comment',
      channel_account_id: 'cha_1',
      target_scope: 'any',
      keywords: ['link'],
      keyword_match: 'contains',
      steps: { messages: [{ kind: 'text', wait_minutes: 0, text: 'Here you go' }] },
    });
  });

  it('asks for the email on the email goal and runs support on every first message', () => {
    expect(templateBodyOf('email', COPY, 'cha_1').steps).toMatchObject({
      email: { on: true, wordings: ['Here you go'] },
      messages: [{ text: 'Thanks!' }],
    });
    expect(templateBodyOf('support', COPY, 'cha_1')).toMatchObject({
      trigger_type: 'first_message',
      keywords: [],
      keyword_match: 'any',
    });
  });

  it('says hello first only on a comment start whose words promise a button (#16)', () => {
    const hello = { text: 'Hey!', button: 'Send me the link' };
    const promising = { ...COPY, you: "Here's the link you asked for! Tap below." };
    expect(templateNeedsHello('comments', promising)).toBe(true);
    expect(templateNeedsHello('comments', COPY)).toBe(false);
    // A message start may add the link with the hello off.
    expect(templateNeedsHello('sell', promising)).toBe(false);
    expect(templateBodyOf('comments', { ...promising, hello }, 'cha_1').steps).toEqual({
      hello: {
        on: true,
        versions: [
          { text: 'Hey!', buttons: [{ title: 'Send me the link', action: 'next' }] },
        ],
      },
      messages: [{ kind: 'text', wait_minutes: 0, text: promising.you }],
    });
    expect(templateBodyOf('comments', COPY, 'cha_1').steps).not.toHaveProperty('hello');
  });

  it('knows a template that promises a button it does not have (#16)', () => {
    const you = 'Here are today’s prices. Tap to shop.'.replace('’', "'");
    expect(templatePromisesButton('sell', { ...COPY, you })).toBe(true);
    expect(templatePromisesButton('sell', COPY)).toBe(false);
    expect(templatePromisesButton('email', { ...COPY, freebie: you })).toBe(true);
    expect(templatePromisesButton('support', { ...COPY, freebie: you })).toBe(false);
  });

  it('keys the create by workspace, goal and account', () => {
    expect(automationKeyOf('org_1', 'sell', 'cha_1')).toBe(
      'onboarding-automation:org_1:sell:cha_1',
    );
  });
});
