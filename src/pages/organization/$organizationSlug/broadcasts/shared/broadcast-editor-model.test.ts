import { describe, expect, it } from 'vitest';

import {
  blankValues,
  canSaveDraft,
  draftOf,
  editorErrors,
  type EditorMessage,
  isLinkValid,
  missingParts,
  savedPictureUploadId,
  sendPlanOf,
  storedMessageCount,
  valuesOf,
} from './broadcast-editor-model.ts';
import { tagsTree, WHOLE_AUDIENCE } from './broadcast-status.ts';
import { broadcastFixture } from './broadcasts.fixtures.ts';

const NOW = new Date('2026-12-12T08:00:00').getTime();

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
    expect(editorErrors(blankValues(), NOW)).toEqual({
      name: 'name',
      message: 'message',
    });
    expect(missingParts(editorErrors(blankValues(), NOW))).toEqual(['name', 'message']);
  });

  it('accepts https links only', () => {
    expect(isLinkValid({ title: 'Shop', url: 'https://shop.example.com/x' })).toBe(true);
    expect(isLinkValid({ title: 'Shop', url: 'http://shop.example.com' })).toBe(false);
    expect(isLinkValid({ title: '', url: 'https://shop.example.com' })).toBe(false);
  });

  it('checks the schedule against now', () => {
    const base = { ...blankValues(), name: 'A', timing: 'scheduled' as const };
    base.messages = [{ text: 'hi', buttons: [], waitMinutes: 0, original: null }];
    expect(editorErrors({ ...base, date: '' }, NOW).when).toBe('when');
    expect(editorErrors({ ...base, date: '2026-12-11' }, NOW).when).toBe('past');
    expect(editorErrors({ ...base, date: '2027-03-01' }, NOW).when).toBe('tooFar');
    expect(editorErrors({ ...base, date: '2026-12-13' }, NOW)).toEqual({});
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

  it('round-trips a tagged, scheduled broadcast', () => {
    const values = valuesOf(
      broadcastFixture({
        status: 'scheduled',
        conditions: tagsTree(['vip']),
        scheduled_at: new Date('2026-12-20T10:30:00').toISOString(),
      }),
    );
    expect(values).toMatchObject({
      audience: 'tags',
      tags: ['vip'],
      timing: 'scheduled',
    });
    expect(values.time).toBe('10:30');
    expect(sendPlanOf(values)).toMatchObject({ mode: 'scheduled' });
    expect(sendPlanOf({ ...values, timing: 'open', days: 4 })).toEqual({
      mode: 'when_chat_opens',
      open_wait_days: 4,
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
      expect(editorErrors(values, NOW)).toEqual({});
      expect(draftOf(values).messages).toEqual([
        { kind: 'image', wait_minutes: 0, upload_id: 'upl_1' },
      ]);
    });

    it('refuses more than 3 stored messages, a picture counting as one', () => {
      const values = {
        ...blankValues(),
        name: 'A',
        messages: [card({ image: picture(null) }), card({ image: picture(null) })],
      };
      expect(storedMessageCount(values)).toBe(4);
      const errors = editorErrors(values, NOW);
      expect(errors.message).toBe('tooMany');
      expect(canSaveDraft(errors)).toBe(false);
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
