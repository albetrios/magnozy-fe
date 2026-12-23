import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import { canSendOf, errorMessages, footerHint, missingTooltip } from './editor-copy.ts';

const t = ((key: string, options?: Record<string, unknown>) =>
  `${key}${options ? JSON.stringify(options) : ''}`) as unknown as TFunction;

describe('editor-copy', () => {
  it('orders the errors as the form reads', () => {
    expect(errorMessages(t, { when: 'past', name: 'name' })).toEqual([
      'editor.errors.name',
      'editor.errors.past',
    ]);
  });

  it('lists only the missing parts', () => {
    expect(missingTooltip(t, { message: 'message' })).toBe(
      'editor.footer.missing{"parts":"editor.footer.parts.message"}',
    );
  });

  it('says the edited broadcast was cancelled or replaced', () => {
    expect(
      footerHint({
        t,
        named: true,
        original: broadcastFixture({ status: 'cancelled' }),
        count: undefined,
        formatNumber: String,
      }),
    ).toBe('editor.footer.hintCancelled');
  });

  it('says a draft someone else scheduled meanwhile stays on their schedule', () => {
    expect(
      footerHint({
        t,
        named: true,
        original: broadcastFixture({ status: 'scheduled' }),
        openedAsDraft: true,
        count: undefined,
        formatNumber: String,
      }),
    ).toBe('editor.footer.hintScheduledMeanwhile');
  });

  it.each([
    ['a new one', null, false, true],
    ['its own draft', 'draft', true, true],
    ['a scheduled one', 'scheduled', false, true],
    ['a draft someone else scheduled', 'scheduled', true, false],
    ['one that started', 'sending', false, false],
    ['a cancelled one', 'cancelled', false, false],
  ] as const)('offers Send for %s: %#', (_what, status, openedAsDraft, offered) => {
    const original = status === null ? null : broadcastFixture({ status });
    expect(canSendOf({ original, openedAsDraft })).toBe(offered);
    // While nobody knows whether the last send went out, Send is how to find out.
    expect(canSendOf({ original, openedAsDraft, isUnanswered: true })).toBe(true);
  });

  it('blames nobody while its own send has no answer', () => {
    expect(
      footerHint({
        t,
        named: true,
        original: broadcastFixture({ status: 'cancelled' }),
        isUnanswered: true,
        count: undefined,
        formatNumber: String,
      }),
    ).toBe('editor.footer.hintUnanswered');
  });

  it('hints a scheduled edit first', () => {
    expect(
      footerHint({
        t,
        named: true,
        original: broadcastFixture({ status: 'scheduled' }),
        count: undefined,
        formatNumber: String,
      }),
    ).toBe('editor.footer.hintScheduled');
    expect(
      footerHint({
        t,
        named: false,
        original: null,
        count: undefined,
        formatNumber: String,
      }),
    ).toBe('editor.footer.hintUnnamed');
  });
});
