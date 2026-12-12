import { describe, expect, it } from 'vitest';

import { startOptionOf } from '../../shared/start-catalog.ts';
import {
  fromLocalInput,
  toLocalInput,
  toWriteBody,
  valuesFromSeed,
} from './edit.mapping.ts';

const copy = {
  helloText: 'Hi',
  helloButton: 'Send it',
  followText: 'Follow',
  followVisit: 'Visit',
  followConfirm: 'Done',
  emailWording: 'Email?',
  phoneWording: 'Phone?',
  message: 'Here it is',
  publicReplies: ['a', 'b', 'c'],
  starterQuestions: ['Prices?', 'Shipping?'],
};

describe('edit mapping', () => {
  it('round-trips datetime-local values', () => {
    const iso = fromLocalInput('2026-12-13T10:00');
    expect(iso).not.toBeNull();
    expect(toLocalInput(iso)).toBe('2026-12-13T10:00');
    expect(fromLocalInput('')).toBeNull();
  });

  it('seeds starter questions with an exact match', () => {
    const seed = startOptionOf('starter_question')?.seed;
    if (!seed) throw new Error('missing seed');
    const values = valuesFromSeed(seed, copy);
    expect(values.starterQuestions).toEqual(['Prices?', 'Shipping?']);
    expect(values.keywordMode).toBe('exact');
  });

  it('writes the first hello version and keeps the rest', () => {
    const seed = startOptionOf('comment')?.seed;
    if (!seed) throw new Error('missing seed');
    const saved = {
      hello: {
        on: true,
        wait: 'human',
        versions: [
          { text: 'old', buttons: [] },
          { text: 'second', buttons: [] },
        ],
      },
    };
    const body = toWriteBody({ ...valuesFromSeed(seed, copy), name: ' Guide ' }, saved);
    expect(body.name).toBe('Guide');
    const hello = body.steps?.hello;
    expect(hello?.wait).toBe('human');
    expect(hello?.versions.map((version) => version.text)).toEqual(['Hi', 'second']);
  });

  it('writes no keywords when answering anything', () => {
    const seed = startOptionOf('first_message')?.seed;
    if (!seed) throw new Error('missing seed');
    const body = toWriteBody({ ...valuesFromSeed(seed, copy), keywords: ['x'] }, {});
    expect(body.keywords).toEqual([]);
    expect(body.keyword_match).toBe('any');
  });
});
