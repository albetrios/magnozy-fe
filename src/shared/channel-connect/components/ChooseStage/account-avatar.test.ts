import { describe, expect, it } from 'vitest';

import { avatarTintOf, initialsOf } from './account-avatar.ts';

describe('account avatar', () => {
  it('takes two initials from a handle', () => {
    expect(initialsOf('@nora.shop')).toBe('NS');
    expect(initialsOf('nora')).toBe('NO');
  });

  it('keeps one tint per handle', () => {
    expect(avatarTintOf('@nora.shop')).toBe(avatarTintOf('@nora.shop'));
  });
});
