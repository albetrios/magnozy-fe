import { describe, expect, it } from 'vitest';

import { START_OPTIONS, startOptionOf } from '../../shared/start-catalog.ts';
import {
  detailFromWire,
  fromLocalInput,
  hasHiddenOption,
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
    'shared_post',
    'first_message',
    'default_reply',
    'tag_added',
    'tag_removed',
    'ad_message',
  ])(
    'saves the hello off for %s though it is on, and offers to save it off (bug 35)',
    (start) => {
      const seed = startOptionOf(start)?.seed;
      if (!seed) throw new Error(`missing seed ${start}`);
      const values = { ...valuesFromSeed(seed, copy), helloOn: true };
      expect(toWriteBody(values, { hello: { on: true } }).steps?.hello.on).toBe(false);
      expect(hasHiddenOption(values)).toBe(true);
    },
  );

  it.each(['comment', 'mention', 'live_comment', 'ad_comment', 'dm_keyword'] as const)(
    'saves the hello on for %s (bug 35)',
    (triggerType) => {
      const seed = startOptionOf('comment')?.seed;
      if (!seed) throw new Error('missing seed');
      const values = { ...valuesFromSeed(seed, copy), triggerType, helloOn: true };
      expect(toWriteBody(values, {}).steps?.hello.on).toBe(true);
      expect(hasHiddenOption(values)).toBe(false);
    },
  );

  it('saves the hello off after a change to a start without one, its words kept (bug 35)', () => {
    const seed = startOptionOf('comment')?.seed;
    if (!seed) throw new Error('missing seed');
    const values = valuesFromSeed(seed, copy);
    const changed = { ...values, triggerType: 'story_reply' as const };
    expect(toWriteBody(values, {}).steps?.hello.on).toBe(true);
    const hello = toWriteBody(changed, {}).steps?.hello;
    expect(hello?.on).toBe(false);
    expect(hello?.versions[0]?.text).toBe('Hi');
    expect(hasHiddenOption(changed)).toBe(true);
    expect(hasHiddenOption({ ...changed, helloOn: false })).toBe(false);
    expect(hasHiddenOption(values)).toBe(false);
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

  it('sends the picked post only for "One post", never with another scope (#17)', () => {
    const seed = startOptionOf('comment')?.seed;
    if (!seed) throw new Error('missing seed');
    const picked = {
      ...valuesFromSeed(seed, copy),
      targetMediaId: '17890001',
      targetStoryId: '17890002',
      targetStartsAt: '2026-12-13T10:00',
      targetEndsAt: '2026-12-14T10:00',
    };
    const targetOf = (targetScope: (typeof picked)['targetScope']) => {
      const body = toWriteBody({ ...picked, targetScope }, {});
      return [
        body.target_instagram_media_id,
        body.target_instagram_story_id,
        body.target_starts_at,
        body.target_ends_at,
      ];
    };
    expect(targetOf('specific')).toEqual(['17890001', null, null, null]);
    expect(targetOf('any')).toEqual([null, null, null, null]);
    expect(targetOf('next')).toEqual([null, null, null, null]);
    expect(targetOf('between')).toEqual([
      null,
      null,
      fromLocalInput('2026-12-13T10:00'),
      fromLocalInput('2026-12-14T10:00'),
    ]);
  });

  it('sends the story only for one story of a story reply (#17)', () => {
    const seed = startOptionOf('story_reply')?.seed;
    if (!seed) throw new Error('missing seed');
    const values = {
      ...valuesFromSeed(seed, copy),
      targetMediaId: '17890001',
      targetStoryId: '17890002',
    };
    const one = toWriteBody({ ...values, targetScope: 'specific' }, {});
    expect(one.target_instagram_story_id).toBe('17890002');
    expect(one.target_instagram_media_id).toBeNull();
    const any = toWriteBody({ ...values, targetScope: 'any' }, {});
    expect(any.target_instagram_story_id).toBeNull();
  });

  it('keeps the post a stored "Next post" found, whatever was picked since (#17)', () => {
    const linked = detailFromWire({
      ...wire,
      target_scope: 'next',
      target_instagram_media_id: '17890001',
      target_starts_at: '2026-12-01T00:00:00Z',
    }).values;
    const body = toWriteBody({ ...linked, targetMediaId: '17890009' }, {}, linked);
    expect(body.target_instagram_media_id).toBe('17890001');
    expect(body.target_starts_at).toBeNull();
    // Moving to "Next post" from a stored "One post" starts with no post.
    const one = { ...linked, targetScope: 'specific' as const };
    expect(
      toWriteBody({ ...one, targetScope: 'next' }, {}, one).target_instagram_media_id,
    ).toBeNull();
  });

  // Every scope magnozy-be stores, on a start that may have it (AUTOMATION_TARGET_SCOPES_BY_TRIGGER_TYPE).
  it.each([
    ['comment', 'any', null, null],
    ['comment', 'specific', '17890001', null],
    ['comment', 'next', null, null],
    ['comment', 'next', '17890001', null],
    ['comment', 'from_post', '17890001', null],
    ['story_reply', 'specific', null, '17890002'],
    ['shared_post', 'specific', '17890001', null],
    ['live_comment', 'any_live', null, null],
    ['live_comment', 'next_live', null, null],
    ['live_comment', 'next_live', '17890001', null],
  ] as const)(
    'saves an untouched %s on "%s" with the target it has (%s, %s) (#17)',
    (trigger, scope, mediaId, storyId) => {
      const { values } = detailFromWire({
        ...wire,
        trigger_type: trigger,
        target_scope: scope,
        target_instagram_media_id: mediaId,
        target_instagram_story_id: storyId,
      });
      expect(toWriteBody(values, {}, values)).toMatchObject({
        target_scope: scope,
        target_instagram_media_id: mediaId,
        target_instagram_story_id: storyId,
      });
    },
  );

  it('keeps the Live a stored "next Live" found, whatever the form holds (#17)', () => {
    const { values } = detailFromWire({
      ...wire,
      trigger_type: 'live_comment',
      target_scope: 'next_live',
      target_instagram_media_id: '17890001',
    });
    const body = toWriteBody({ ...values, targetMediaId: '17890009' }, {}, values);
    expect(body.target_instagram_media_id).toBe('17890001');
  });

  it('sends a pasted ID without the spaces around it (#20)', () => {
    const idsOf = (start: string) => {
      const seed = startOptionOf(start)?.seed;
      if (!seed) throw new Error('missing seed');
      const body = toWriteBody(
        {
          ...valuesFromSeed(seed, copy),
          targetScope: 'specific',
          targetMediaId: ' 17890001\n',
          targetStoryId: '\t17890002 ',
        },
        {},
      );
      return [body.target_instagram_media_id, body.target_instagram_story_id];
    };
    expect(idsOf('comment')).toEqual(['17890001', null]);
    expect(idsOf('story_reply')).toEqual([null, '17890002']);
  });

  it('saves the comment options on only for a start that shows them, the choice kept (#37)', () => {
    const seed = startOptionOf('comment')?.seed;
    if (!seed) throw new Error('missing seed');
    const values = {
      ...valuesFromSeed(seed, copy),
      publicReplyOn: true,
      hideComment: true,
    };
    const optionsOf = (triggerType: (typeof values)['triggerType']) => {
      const body = toWriteBody({ ...values, triggerType }, {});
      return [
        body.is_public_reply_enabled,
        body.is_hide_comment_after_direct_message_enabled,
      ];
    };
    expect(optionsOf('comment')).toEqual([true, true]);
    expect(optionsOf('ad_comment')).toEqual([true, true]);
    for (const trigger of [
      'dm_keyword',
      'story_reply',
      'live_comment',
      'mention',
    ] as const)
      expect([trigger, ...optionsOf(trigger)]).toEqual([trigger, false, false]);
    const body = toWriteBody({ ...values, triggerType: 'dm_keyword' }, {});
    expect(body.public_reply_texts).toEqual(['a', 'b', 'c']);
  });

  it('tells a stored option no step shows, to be saved off before go-live (#37)', () => {
    const seed = startOptionOf('dm_keyword')?.seed;
    if (!seed) throw new Error('missing seed');
    const values = { ...valuesFromSeed(seed, copy), helloOn: false };
    expect(hasHiddenOption(values)).toBe(false);
    expect(hasHiddenOption({ ...values, publicReplyOn: true })).toBe(true);
    expect(hasHiddenOption({ ...values, hideComment: true })).toBe(true);
    const comment = { ...values, triggerType: 'comment' as const };
    expect(hasHiddenOption({ ...comment, publicReplyOn: true, hideComment: true })).toBe(
      false,
    );
  });
});
