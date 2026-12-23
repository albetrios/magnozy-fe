import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import { errorMessages, footerHint, missingTooltip } from './editor-copy.ts';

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
