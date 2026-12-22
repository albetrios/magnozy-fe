import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import {
  blankValues,
  canSaveDraft,
  draftOf,
  editorErrors,
  type EditorMessage,
  isLinkValid,
  isMessageTooLong,
  MESSAGE_TEXT_MAX_BYTES,
  messageCardErrorsOf,
  missingParts,
  savedPictureUploadId,
  scheduledAt,
  sendPlanOf,
  storedMessageCount,
  valuesOf,
} from './broadcast-editor-model.ts';
import { tagsTree, WHOLE_AUDIENCE } from './broadcast-status.ts';
import { broadcastFixture } from './broadcasts.fixtures.ts';

/** Far from this machine's zone and from India's, so a read in either would fail. */
const ZONE = 'America/New_York';
const NOW = new Date('2026-12-12T08:00:00-05:00').getTime();

describe('broadcast-editor-model', () => {
  it('opens a new broadcast on the prototype defaults', () => {
    const values = blankValues();
    expect(values).toMatchObject({
      audience: 'whole',
      timing: 'now',
      time: '10:00',
      days: 3,
    });
    expect(values.skipInAutomation).toBe(true);
  });

  it('asks for a name and the first message', () => {
    expect(editorErrors(blankValues(), NOW, ZONE)).toEqual({
      name: 'name',
      message: 'message',
    });
    expect(missingParts(editorErrors(blankValues(), NOW, ZONE))).toEqual([
      'name',
      'message',
    ]);
  });

  it('accepts https links only', () => {
    expect(isLinkValid({ title: 'Shop', url: 'https://shop.example.com/x' })).toBe(true);
    expect(isLinkValid({ title: 'Shop', url: 'http://shop.example.com' })).toBe(false);
    expect(isLinkValid({ title: '', url: 'https://shop.example.com' })).toBe(false);
  });

  it('checks the schedule against now', () => {
    const base = { ...blankValues(), name: 'A', timing: 'scheduled' as const };
    base.messages = [{ text: 'hi', buttons: [], waitMinutes: 0, original: null }];
    expect(editorErrors({ ...base, date: '' }, NOW, ZONE).when).toBe('when');
    expect(editorErrors({ ...base, date: '2026-12-11' }, NOW, ZONE).when).toBe('past');
    expect(editorErrors({ ...base, date: '2027-03-01' }, NOW, ZONE).when).toBe('tooFar');
    expect(editorErrors({ ...base, date: '2026-12-13' }, NOW, ZONE)).toEqual({});
  });

  it('writes the whole audience as its one-condition tree', () => {
    const values = { ...blankValues(), name: ' Spring ' };
    values.messages = [{ text: ' hi ', buttons: [], waitMinutes: 5, original: null }];
    expect(draftOf(values)).toEqual({
      name: 'Spring',
      segment_id: null,
      conditions: WHOLE_AUDIENCE,
      messages: [{ kind: 'text', wait_minutes: 0, text: 'hi' }],
      skip_in_automation: true,
    });
  });

  it("reads the picked date and time in the viewer's zone, not the device's (bug 2)", () => {
    const values = { ...blankValues(), timing: 'scheduled' as const, date: '2026-12-28' };
    const at = { ...values, time: '18:00' };
    expect(scheduledAt(at, ZONE)?.toISOString()).toBe('2026-12-28T23:00:00.000Z');
    expect(scheduledAt(at, 'Asia/Kolkata')?.toISOString()).toBe(
      '2026-12-28T12:30:00.000Z',
    );
    expect(scheduledAt({ ...at, time: '' }, ZONE)).toBeNull();
    // 9:00 AM Eastern is an hour ahead of now there, and hours past in India.
    const soon = { ...values, name: 'A', date: '2026-12-12', time: '09:00' };
    expect(editorErrors(soon, NOW, ZONE).when).toBeUndefined();
    expect(editorErrors(soon, NOW, 'Asia/Kolkata').when).toBe('past');
  });

  it('round-trips a tagged, scheduled broadcast', () => {
    const values = valuesOf(
      broadcastFixture({
        status: 'scheduled',
        conditions: tagsTree(['vip']),
        scheduled_at: '2026-12-20T15:30:00.000Z',
      }),
      ZONE,
    );
    expect(values).toMatchObject({
      audience: 'tags',
      tags: ['vip'],
      timing: 'scheduled',
    });
    expect(values.time).toBe('10:30');
    expect(values.date).toBe('2026-12-20');
    expect(sendPlanOf(values, ZONE)).toEqual({
      mode: 'scheduled',
      scheduled_at: '2026-12-20T15:30:00.000Z',
    });
    expect(sendPlanOf({ ...values, timing: 'open', days: 4 }, ZONE)).toEqual({
      mode: 'when_chat_opens',
      open_wait_days: 4,
    });
  });

  describe('the days a waiting broadcast was saved with (#71)', () => {
    const waiting = (days: number) =>
      broadcastFixture({
        status: 'waiting_for_chats',
        started_at: '2026-12-10T09:00:00.000Z',
        ends_at: new Date(
          new Date('2026-12-10T09:00:00.000Z').getTime() + days * 86_400_000,
        ).toISOString(),
      });

    it('keeps 7 days as 7, and any other count as it was', () => {
      expect(valuesOf(waiting(7), ZONE)).toMatchObject({ timing: 'open', days: 7 });
      expect(valuesOf(waiting(5), ZONE).days).toBe(5);
      expect(sendPlanOf(valuesOf(waiting(7), ZONE), ZONE)).toEqual({
        mode: 'when_chat_opens',
        open_wait_days: 7,
      });
    });

    it('keeps the default for any other timing, or a wait with no end', () => {
      const blankDays = blankValues().days;
      expect(valuesOf(broadcastFixture({ status: 'draft' }), ZONE).days).toBe(blankDays);
      expect(valuesOf({ ...waiting(7), ends_at: null }, ZONE).days).toBe(blankDays);
      expect(valuesOf(waiting(12), ZONE).days).toBe(7);
    });
  });

  describe('a stored audience the cards cannot draw (#66)', () => {
    // A deleted segment's two rules, kept on the copy.
    const rules = {
      op: 'and' as const,
      items: [
        { field: 'tags', match: 'all', values: ['vip', 'spring'] },
        { field: 'last_seen', from: '2026-11-01T00:00:00.000Z' },
      ],
    };

    it('keeps the tree as the saved choice and sends it back untouched', () => {
      const values = valuesOf(
        broadcastFixture({ conditions: rules }),
        ZONE,
        'Copy of Spring',
      );
      expect(values).toMatchObject({
        audience: 'saved',
        savedConditions: rules,
        segmentId: '',
        tags: [],
      });
      expect(editorErrors(values, NOW, ZONE).audience).toBeUndefined();
      expect(draftOf(values)).toMatchObject({ segment_id: null, conditions: rules });
    });

    it('asks for a segment when the broadcast has no audience', () => {
      const values = valuesOf(
        broadcastFixture({ segment_id: null, conditions: null }),
        ZONE,
      );
      expect(values).toMatchObject({
        audience: 'segment',
        segmentId: '',
        savedConditions: null,
      });
      expect(editorErrors(values, NOW, ZONE).audience).toBe('segment');
    });

    it('keeps the whole audience, a segment and a tags rule on their own cards', () => {
      expect(
        valuesOf(broadcastFixture({ conditions: WHOLE_AUDIENCE }), ZONE).audience,
      ).toBe('whole');
      expect(valuesOf(broadcastFixture({ segment_id: 'seg_1' }), ZONE)).toMatchObject({
        audience: 'segment',
        segmentId: 'seg_1',
        savedConditions: null,
      });
      expect(
        valuesOf(broadcastFixture({ conditions: tagsTree(['vip']) }), ZONE)
          .savedConditions,
      ).toBeNull();
    });

    it.each([
      [
        'a first-seen rule with an end',
        {
          op: 'and' as const,
          items: [
            {
              field: 'first_seen',
              from: '1970-01-01T00:00:00.000Z',
              to: '2026-01-01T00:00:00.000Z',
            },
          ],
        },
      ],
      [
        'a tags rule with one more key',
        {
          op: 'and' as const,
          items: [{ field: 'tags', match: 'any', values: ['vip'], negate: true }],
        },
      ],
    ])('keeps %s as saved, not on a card that would drop a key', (_rule, tree) => {
      const values = valuesOf(broadcastFixture({ conditions: tree }), ZONE);
      expect(values).toMatchObject({
        audience: 'saved',
        savedConditions: tree,
        tags: [],
      });
      expect(draftOf(values).conditions).toEqual(tree);
    });

    it('sends only the picked card after switching, and the rules again on switching back', () => {
      const values = valuesOf(broadcastFixture({ conditions: rules }), ZONE);
      expect(draftOf({ ...values, audience: 'whole' })).toMatchObject({
        segment_id: null,
        conditions: WHOLE_AUDIENCE,
      });
      expect(draftOf({ ...values, audience: 'tags', tags: ['vip'] }).conditions).toEqual(
        tagsTree(['vip']),
      );
      expect(
        draftOf({ ...values, audience: 'segment', segmentId: 'seg_1' }),
      ).toMatchObject({ segment_id: 'seg_1', conditions: null });
      expect(draftOf({ ...values, audience: 'saved' }).conditions).toEqual(rules);
    });

    it('sends no audience at all for a broadcast that had none', () => {
      const values = valuesOf(
        broadcastFixture({ segment_id: null, conditions: null }),
        ZONE,
      );
      expect(draftOf(values)).toMatchObject({ segment_id: null, conditions: null });
    });
  });

  describe('pictures', () => {
    const picture = (uploadId: string | null) => ({
      url: 'blob:hero',
      name: 'hero.png',
      file: null,
      uploadId,
    });
    const card = (overrides: Partial<EditorMessage> = {}): EditorMessage => ({
      text: 'Hi',
      buttons: [],
      waitMinutes: 60,
      original: null,
      ...overrides,
    });

    it("saves a picture as an image message with the card's wait, its text right after", () => {
      const values = {
        ...blankValues(),
        name: 'A',
        messages: [card({ waitMinutes: 0 }), card({ image: picture('upl_1') })],
      };
      expect(draftOf(values).messages).toEqual([
        { kind: 'text', wait_minutes: 0, text: 'Hi' },
        { kind: 'image', wait_minutes: 60, upload_id: 'upl_1' },
        { kind: 'text', wait_minutes: 0, text: 'Hi' },
      ]);
    });

    it('saves a picture alone, and counts it as the first message', () => {
      const values = {
        ...blankValues(),
        name: 'A',
        messages: [card({ text: '', image: picture('upl_1') })],
      };
      expect(editorErrors(values, NOW, ZONE)).toEqual({});
      expect(draftOf(values).messages).toEqual([
        { kind: 'image', wait_minutes: 0, upload_id: 'upl_1' },
      ]);
    });

    it('reopens a saved picture and its text as one card, and saves them back the same (#75)', () => {
      const stored = [
        { kind: 'text', wait_minutes: 0, text: 'Hello' },
        { kind: 'image', wait_minutes: 60, upload_id: 'upl_1' },
        {
          kind: 'text',
          wait_minutes: 0,
          text: 'Hi',
          buttons: [{ title: 'Shop', url: 'https://shop.example.com' }],
        },
      ];
      const values = valuesOf(
        broadcastFixture({ messages: stored, conditions: WHOLE_AUDIENCE }),
        ZONE,
      );
      expect(values.messages).toEqual([
        { text: 'Hello', buttons: [], waitMinutes: 0, original: null },
        {
          text: 'Hi',
          buttons: [{ title: 'Shop', url: 'https://shop.example.com' }],
          waitMinutes: 60,
          original: null,
          image: { url: '', name: '', file: null, uploadId: 'upl_1' },
        },
      ]);
      expect(editorErrors({ ...values, name: 'A' }, NOW, ZONE)).toEqual({});
      expect(draftOf(values).messages).toEqual(stored);
    });

    it.each([
      [
        'a text that waits after the picture',
        [
          { kind: 'image', wait_minutes: 0, upload_id: 'upl_1' },
          { kind: 'text', wait_minutes: 5, text: 'Hi' },
        ],
      ],
      [
        'a picture with versions',
        [
          {
            kind: 'image',
            wait_minutes: 0,
            upload_id: 'upl_1',
            versions: [{ upload_id: 'upl_2' }],
          },
          { kind: 'text', wait_minutes: 0, text: 'Hi' },
        ],
      ],
      ['a picture alone', [{ kind: 'image', wait_minutes: 0, upload_id: 'upl_1' }]],
    ])('keeps %s as stored', (_shape, stored) => {
      const values = valuesOf(broadcastFixture({ messages: stored }), ZONE);
      expect(values.messages).toHaveLength(stored.length);
      expect(values.messages[0]?.original).toEqual(stored[0]);
      expect(draftOf(values).messages).toEqual(stored);
    });

    it('refuses more than 3 stored messages, a picture counting as one', () => {
      const values = {
        ...blankValues(),
        name: 'A',
        messages: [card({ image: picture(null) }), card({ image: picture(null) })],
      };
      expect(storedMessageCount(values)).toBe(4);
      const errors = editorErrors(values, NOW, ZONE);
      expect(errors.message).toBe('tooMany');
      expect(canSaveDraft(errors)).toBe(false);
    });
  });

  describe('message length (Round 2 #1)', () => {
    const card = (overrides: Partial<EditorMessage> = {}): EditorMessage => ({
      text: 'Hi',
      buttons: [],
      waitMinutes: 0,
      original: null,
      ...overrides,
    });
    // 'ક' is one Gujarati letter, three UTF-8 bytes.
    const gujarati = (letters: number) => 'ક'.repeat(letters);
    const link = { title: 'Shop', url: 'https://example.com' };

    it('counts text without buttons in UTF-8 bytes, as the server does', () => {
      expect(isMessageTooLong(card({ text: gujarati(419) }))).toBe(true);
      expect(isMessageTooLong(card({ text: gujarati(333) }))).toBe(false);
      expect(isMessageTooLong(card({ text: 'a'.repeat(MESSAGE_TEXT_MAX_BYTES) }))).toBe(
        false,
      );
      expect(
        isMessageTooLong(card({ text: 'a'.repeat(MESSAGE_TEXT_MAX_BYTES + 1) })),
      ).toBe(true);
    });

    it('counts text with link buttons in characters against 640', () => {
      expect(isMessageTooLong(card({ text: gujarati(640), buttons: [link] }))).toBe(
        false,
      );
      expect(isMessageTooLong(card({ text: 'a'.repeat(641), buttons: [link] }))).toBe(
        true,
      );
      // An empty button row is not sent, so the byte rule applies.
      expect(
        isMessageTooLong(
          card({ text: gujarati(419), buttons: [{ title: '', url: '' }] }),
        ),
      ).toBe(true);
    });

    it('never checks a kept message of another kind', () => {
      const original = { kind: 'image' as const, wait_minutes: 0, upload_id: 'upl_1' };
      expect(isMessageTooLong(card({ text: gujarati(419), original }))).toBe(false);
    });

    it('blocks the draft and names the messages part', () => {
      const values = {
        ...blankValues(),
        name: 'A',
        messages: [card({ text: gujarati(419) })],
      };
      const errors = editorErrors(values, NOW, ZONE);
      expect(errors.messageLength).toBe('tooLong');
      expect(canSaveDraft(errors)).toBe(false);
      expect(missingParts(errors)).toEqual(['message']);
    });

    it("puts the server's refusal under the card that holds the stored message", () => {
      const picture = {
        url: 'blob:hero',
        name: 'hero.png',
        file: null,
        uploadId: 'upl_1',
      };
      const values = {
        messages: [card({ text: 'Hi', image: picture }), card({ text: 'Long' })],
      };
      const refusal = (field: string, status = 400) =>
        new HttpError('Bad Request', status, '/broadcasts', 'POST', {
          error: { errors: [{ field, message: 'Write a shorter text.' }] },
        });
      // Card 1 is stored messages 0 (picture) and 1 (text); card 2 is stored message 2.
      expect(messageCardErrorsOf(refusal('body.messages.1.text'), values)).toEqual(
        new Map([[0, 'Write a shorter text.']]),
      );
      expect(messageCardErrorsOf(refusal('body.messages.2.text'), values)).toEqual(
        new Map([[1, 'Write a shorter text.']]),
      );
      expect(messageCardErrorsOf(refusal('messages/2/text'), values)).toEqual(
        new Map([[1, 'Write a shorter text.']]),
      );
      expect(messageCardErrorsOf(refusal('body.name'), values).size).toBe(0);
      expect(messageCardErrorsOf(refusal('body.messages.2.text', 409), values).size).toBe(
        0,
      );
      expect(messageCardErrorsOf(new Error('offline'), values).size).toBe(0);
    });
  });

  describe('savedPictureUploadId', () => {
    it('reads the upload of a saved image message only', () => {
      expect(
        savedPictureUploadId({ kind: 'image', wait_minutes: 0, upload_id: 'upl_1' }),
      ).toBe('upl_1');
      expect(savedPictureUploadId({ kind: 'image', wait_minutes: 0 })).toBeNull();
      expect(
        savedPictureUploadId({ kind: 'text', wait_minutes: 0, text: 'Hi' }),
      ).toBeNull();
      expect(savedPictureUploadId(null)).toBeNull();
    });
  });
});
