import { describe, expect, it } from 'vitest';

import { aboutYouSchema, profileCompleteness } from './account-profile.ts';

describe('profile', () => {
  it('scores name 50, title 30, photo 20', () => {
    expect(profileCompleteness({ name: 'Nora', title: '', hasPhoto: false })).toBe(50);
    expect(profileCompleteness({ name: 'Nora', title: 'Potter', hasPhoto: false })).toBe(
      80,
    );
    expect(profileCompleteness({ name: 'Nora', title: 'Potter', hasPhoto: true })).toBe(
      100,
    );
  });

  it('refuses an empty name and a name over 60', () => {
    expect(aboutYouSchema.safeParse({ name: '  ', title: '' }).success).toBe(false);
    expect(aboutYouSchema.safeParse({ name: 'a'.repeat(61), title: '' }).success).toBe(
      false,
    );
    expect(aboutYouSchema.safeParse({ name: 'Nora', title: '' }).success).toBe(true);
  });
});
