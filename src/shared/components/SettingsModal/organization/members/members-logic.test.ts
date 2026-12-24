import { describe, expect, it } from 'vitest';

import {
  checkInvite,
  countByRole,
  filterPeople,
  initialsOf,
  looksLikeEmail,
  parseInviteEmails,
} from './members-logic.ts';

describe('members-logic', () => {
  it('splits, lower-cases and drops blanks', () => {
    expect(parseInviteEmails(' A@x.io, b@y.io;c@z.io\n ')).toEqual([
      'a@x.io',
      'b@y.io',
      'c@z.io',
    ]);
  });

  it('checks a draft', () => {
    const taken = new Set(['here@x.io']);
    expect(checkInvite('', taken)).toEqual({ kind: 'empty' });
    expect(checkInvite('nope', taken)).toEqual({ kind: 'invalid', emails: ['nope'] });
    expect(checkInvite('here@x.io', taken)).toEqual({
      kind: 'taken',
      emails: ['here@x.io'],
    });
    expect(checkInvite('a@x.io a@x.io', taken)).toEqual({
      kind: 'ok',
      emails: ['a@x.io'],
    });
    const many = Array.from(
      { length: 21 },
      (_, i) => `p${'abcdefghijklmnopqrstu'[i]}@x.io`,
    ).join(' ');
    expect(checkInvite(many, taken)).toEqual({ kind: 'tooMany', max: 20 });
  });

  it('counts and filters by role', () => {
    const rows = [
      { name: 'Ann Lee', email: 'ann@x.io', role: 'owner' as const },
      { name: 'Bo', email: 'bo@x.io', role: 'editor' as const },
    ];
    expect(countByRole(rows, (r) => r.role)).toEqual({
      owner: 1,
      admin: 0,
      editor: 1,
      viewer: 0,
    });
    expect(filterPeople(rows, 'editor', '', (r) => r.role)).toHaveLength(1);
    expect(filterPeople(rows, 'all', 'ANN', (r) => r.role)).toHaveLength(1);
  });

  it('tells an address from a typo', () => {
    expect(looksLikeEmail('a@b.io')).toBe(true);
    expect(looksLikeEmail('a@b.c')).toBe(false);
    expect(looksLikeEmail('a@@b.io')).toBe(false);
    expect(looksLikeEmail('@b.io')).toBe(false);
  });

  it('makes initials', () => {
    expect(initialsOf('Ann Lee')).toBe('AL');
    expect(initialsOf('', 'zed@x.io')).toBe('ZE');
    expect(initialsOf('🌷 Anaya')).toBe('🌷A');
  });
});
