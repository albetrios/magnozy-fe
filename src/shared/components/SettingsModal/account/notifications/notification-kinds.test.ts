import { describe, expect, it } from 'vitest';

import {
  applyRow,
  EMAIL_ROWS,
  ROW_KINDS,
  rowItems,
  rowState,
} from './notification-kinds.ts';

describe('notification-kinds', () => {
  it('maps all eight rows onto the eight backend kinds', () => {
    expect(EMAIL_ROWS).toHaveLength(8);
    const kinds = new Set(EMAIL_ROWS.flatMap((row) => ROW_KINDS[row]));
    expect([...kinds].sort()).toEqual(
      [
        'automation_problem',
        'billing',
        'broadcast_or_past_comments_done',
        'contact_details_left',
        'instagram_conversation_new_message',
        'instagram_conversation_window_closing',
        'team_change',
        'weekly_summary',
      ].sort(),
    );
  });

  it('folds stopped and error into one kind', () => {
    expect(rowItems('stopped', false)).toEqual([
      { kind: 'automation_problem', channel: 'EMAIL', is_enabled: false },
    ]);
    const next = applyRow(
      { automation_problem: { enabled: true, locked: false } },
      'error',
      false,
    );
    expect(rowState(next, 'stopped').enabled).toBe(false);
  });

  it('writes both inbox kinds', () => {
    expect(rowItems('inbox', true).map((item) => item.kind)).toEqual([
      'instagram_conversation_new_message',
      'instagram_conversation_window_closing',
    ]);
  });

  it('keeps a locked kind on', () => {
    const kinds = { billing: { enabled: true, locked: true } };
    expect(applyRow(kinds, 'billing', false).billing?.enabled).toBe(true);
    expect(rowState(kinds, 'billing')).toEqual({ enabled: true, locked: true });
  });
});
