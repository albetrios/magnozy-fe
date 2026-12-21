import { describe, expect, it } from 'vitest';

import { bulkActionKindsOf, canSelectContacts } from './audience-bulk-actions.ts';

const NONE = { canWrite: false, canDelete: false, canExport: false };

describe('audience bulk actions (#53)', () => {
  it('offers each action only to a member allowed to take it', () => {
    expect(
      bulkActionKindsOf({ canWrite: true, canDelete: true, canExport: true }),
    ).toEqual(['tag', 'export', 'delete']);
    expect(bulkActionKindsOf({ ...NONE, canWrite: true })).toEqual(['tag']);
    expect(bulkActionKindsOf({ ...NONE, canExport: true })).toEqual(['export']);
    expect(bulkActionKindsOf({ ...NONE, canDelete: true })).toEqual(['delete']);
  });

  it('lets a member select only with a bulk action to take', () => {
    expect(canSelectContacts(NONE)).toBe(false);
    expect(canSelectContacts({ ...NONE, canWrite: true })).toBe(true);
    expect(canSelectContacts({ ...NONE, canExport: true })).toBe(true);
    expect(canSelectContacts({ ...NONE, canDelete: true })).toBe(true);
  });
});
