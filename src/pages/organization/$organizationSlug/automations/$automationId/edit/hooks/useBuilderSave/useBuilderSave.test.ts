import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import { isRecordChanged, savedToastKey } from './useBuilderSave.ts';

describe('useBuilderSave helpers', () => {
  it('words the save toast by status', () => {
    expect(savedToastKey('draft')).toBe('toast.savedDraft');
    expect(savedToastKey('live')).toBe('toast.savedLive');
    expect(savedToastKey('paused')).toBe('toast.savedPaused');
  });

  it('spots a record_changed conflict', () => {
    const conflict = new HttpError('conflict', 409, '/app/automations/aut_1', 'PATCH', {
      error: { reason: 'record_changed' },
    });
    expect(isRecordChanged(conflict)).toBe(true);
    expect(isRecordChanged(new Error('x'))).toBe(false);
  });
});
