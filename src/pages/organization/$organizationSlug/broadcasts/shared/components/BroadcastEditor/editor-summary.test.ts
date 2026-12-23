import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { blankValues } from '../../broadcast-editor-model.ts';
import {
  notesOf,
  outsideOf,
  peopleOf,
  skippedInAutomationOf,
  toLine,
  whenLine,
} from './editor-summary.ts';

const t = ((key: string, options?: Record<string, unknown>) =>
  `${key}${options ? JSON.stringify(options) : ''}`) as unknown as TFunction;
const format = {
  number: String,
  dateTime: (at: Date) => at.toISOString(),
  timeZone: 'America/New_York',
};
const count = {
  matched: 10,
  can_receive_now: 7,
  skipped_in_automation: 2,
  is_counting: false,
};

describe('editor-summary', () => {
  it('names who it goes to', () => {
    const people = peopleOf(t, count, format);
    expect(people).toBe('editor.summary.people{"count":10,"formattedCount":"10"}');
    expect(toLine(t, { ...blankValues(), audience: 'tags' }, [], people)).toBe(
      'editor.summary.toNoTags',
    );
    expect(peopleOf(t, undefined, format)).toBe('editor.summary.peopleUnknown');
  });

  it('names a saved audience as itself, not the whole audience (#66)', () => {
    expect(toLine(t, { ...blankValues(), audience: 'saved' }, [], '4 people')).toBe(
      'editor.summary.toSaved{"people":"4 people"}',
    );
  });

  it('says when', () => {
    expect(whenLine(t, blankValues(), format)).toBe('editor.summary.whenNow');
    expect(
      whenLine(
        t,
        { ...blankValues(), timing: 'scheduled', date: '2026-12-28', time: '18:00' },
        format,
      ),
    ).toBe('2026-12-28T23:00:00.000Z');
    expect(whenLine(t, { ...blankValues(), timing: 'scheduled' }, format)).toBe(
      'editor.summary.whenPick',
    );
  });

  it('notes the window and the automations', () => {
    const notes = notesOf(t, blankValues(), count, format);
    expect(notes[0]).toContain('editor.summary.outside');
    expect(notes[1]).toBe('editor.summary.recent');
    expect(notes[2]).toContain('editor.summary.inAutomation{');
  });

  it('counts who is outside the 24-hour window, and nobody while it is unknown', () => {
    expect(outsideOf(count)).toBe(3);
    expect(outsideOf({ ...count, can_receive_now: 12 })).toBe(0);
    expect(outsideOf({ ...count, can_receive_now: null })).toBe(0);
    expect(outsideOf(undefined)).toBe(0);
  });

  it('counts who is skipped in an automation, only while the switch applies', () => {
    const on = { ...blankValues(), skipInAutomation: true };
    expect(skippedInAutomationOf(on, count)).toBe(2);
    expect(skippedInAutomationOf({ ...on, timing: 'scheduled' }, count)).toBe(2);
    expect(skippedInAutomationOf({ ...on, timing: 'open' }, count)).toBe(0);
    expect(skippedInAutomationOf({ ...on, skipInAutomation: false }, count)).toBe(0);
    expect(skippedInAutomationOf(on, { ...count, skipped_in_automation: null })).toBe(0);
    expect(skippedInAutomationOf(on, undefined)).toBe(0);
  });
});
