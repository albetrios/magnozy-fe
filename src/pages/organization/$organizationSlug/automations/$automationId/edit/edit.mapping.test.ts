import { describe, expect, it } from 'vitest';

import { START_OPTIONS, startOptionOf } from '../../shared/start-catalog.ts';
import {
  detailFromWire,
  fromLocalInput,
  hasHiddenHello,
  toLocalInput,
  toWriteBody,
  valuesFromSeed,
} from './edit.mapping.ts';
import { railSteps } from './edit.rail.ts';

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

/** A saved automation as magnozy-be answers it, its sections empty. */
const wire = {
  id: 'aut_1',
  name: 'A',
  status: 'draft' as const,
  trigger_type: 'comment' as const,
  channel_account_id: 'cha_1',
  keyword_match: 'similar' as const,
  keywords: [],
  target_scope: 'any' as const,
  target_instagram_media_id: null,
  target_instagram_story_id: null,
  target_starts_at: null,
  target_ends_at: null,
  active_starts_at: null,
  active_ends_at: null,
  starter_questions: [],
  ref_code: null,
  link_url: null,
  is_public_reply_enabled: false,
  public_reply_texts: [],
  is_public_reply_mention_enabled: false,
  is_reply_like_person_enabled: false,
  is_hide_comment_after_direct_message_enabled: false,
  updated_at: '2026-12-01T00:00:00Z',
  updated_by_user_id: null,
  steps: {},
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

  it('reads the finished link of a link / QR code start (bug 40)', () => {
    const link = 'https://ig.me/m/studio?ref=summer';
    const saved = { ...wire, trigger_type: 'ref_link' as const, ref_code: 'summer' };
    expect(detailFromWire({ ...saved, link_url: link }).linkUrl).toBe(link);
    expect(detailFromWire(saved).linkUrl).toBeNull();
  });

  it('never saves a hello on for a start that does not show it (bug 35)', () => {
    for (const { seed } of START_OPTIONS) {
      const body = toWriteBody({ ...valuesFromSeed(seed, copy), helloOn: true }, {});
      expect([seed.trigger, body.steps?.hello.on]).toEqual([
        seed.trigger,
        railSteps(seed.trigger).includes('hello'),
      ]);
    }
  });

  it.each([
    'ref_link',
    'starter_question',
    'story_reply',
    'story_mention',
    'story_repost',
  ])(
    'saves the hello off for %s though it is on, and offers to save it off (bug 35)',
    (start) => {
      const seed = startOptionOf(start)?.seed;
      if (!seed) throw new Error(`missing seed ${start}`);
      const values = { ...valuesFromSeed(seed, copy), helloOn: true };
      expect(toWriteBody(values, { hello: { on: true } }).steps?.hello.on).toBe(false);
      expect(hasHiddenHello(values)).toBe(true);
    },
  );

  it.each(['comment', 'dm_keyword'])('saves the hello on for %s (bug 35)', (start) => {
    const seed = startOptionOf(start)?.seed;
    if (!seed) throw new Error(`missing seed ${start}`);
    const values = { ...valuesFromSeed(seed, copy), helloOn: true };
    expect(toWriteBody(values, {}).steps?.hello.on).toBe(true);
    expect(hasHiddenHello(values)).toBe(false);
  });

  it('saves the hello off after a change to a start without one, its words kept (bug 35)', () => {
    const seed = startOptionOf('comment')?.seed;
    if (!seed) throw new Error('missing seed');
    const values = valuesFromSeed(seed, copy);
    const changed = { ...values, triggerType: 'story_reply' as const };
    expect(toWriteBody(values, {}).steps?.hello.on).toBe(true);
    const hello = toWriteBody(changed, {}).steps?.hello;
    expect(hello?.on).toBe(false);
    expect(hello?.versions[0]?.text).toBe('Hi');
    expect(hasHiddenHello(changed)).toBe(true);
    expect(hasHiddenHello({ ...changed, helloOn: false })).toBe(false);
    expect(hasHiddenHello(values)).toBe(false);
  });

  it('writes no keywords when answering anything', () => {
    const seed = startOptionOf('first_message')?.seed;
    if (!seed) throw new Error('missing seed');
    const body = toWriteBody({ ...valuesFromSeed(seed, copy), keywords: ['x'] }, {});
    expect(body.keywords).toEqual([]);
    expect(body.keyword_match).toBe('any');
  });

  it('saves "Also start from" with the automation, only the ways its start allows', () => {
    const seed = startOptionOf('comment')?.seed;
    if (!seed) throw new Error('missing seed');
    const values = valuesFromSeed(seed, copy);
    expect(values.alsoStartFrom).toEqual([]);
    expect(
      toWriteBody({ ...values, alsoStartFrom: ['story_reply', 'dm'] }, {})
        .also_start_from,
    ).toEqual(['story_reply', 'dm']);
    expect(
      toWriteBody(
        { ...values, triggerType: 'dm_keyword', alsoStartFrom: ['story_reply', 'dm'] },
        {},
      ).also_start_from,
    ).toEqual(['story_reply']);
  });

  it('reads "Also start from" from the record, none when it is absent', () => {
    expect(detailFromWire(wire).values.alsoStartFrom).toEqual([]);
    expect(
      detailFromWire({ ...wire, also_start_from: ['dm'] }).values.alsoStartFrom,
    ).toEqual(['dm']);
  });

  it('sends once_a_day for a catch-all with no reply mode, so it can go live (#37)', () => {
    const seed = startOptionOf('default_reply')?.seed;
    if (!seed) throw new Error('missing seed');
    const values = valuesFromSeed(seed, copy);
    expect(values.defaultReplyMode).toBeNull();
    expect(toWriteBody(values, {}).default_reply_mode).toBe('once_a_day');
  });

  it('keeps a loaded reply mode, and sends none for a start that is no catch-all', () => {
    const loaded = detailFromWire({
      ...wire,
      trigger_type: 'default_reply',
      default_reply_mode: 'every_time',
    });
    expect(loaded.values.defaultReplyMode).toBe('every_time');
    expect(toWriteBody(loaded.values, {}).default_reply_mode).toBe('every_time');
    expect(detailFromWire(wire).values.defaultReplyMode).toBeNull();
    expect(toWriteBody(detailFromWire(wire).values, {}).default_reply_mode).toBeNull();
  });

  it('reads who saved the automation last, none when no person did', () => {
    expect(detailFromWire(wire).updatedByUserId).toBeNull();
    expect(
      detailFromWire({ ...wire, updated_by_user_id: 'usr_nora' }).updatedByUserId,
    ).toBe('usr_nora');
  });
});
