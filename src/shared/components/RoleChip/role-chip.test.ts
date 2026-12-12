import { describe, expect, it } from 'vitest';

import { Crown, Tag } from '@/shared/icons/index.ts';

import { roleChipOf } from './role-chip.ts';

describe('roleChipOf', () => {
  it('colours the built-in roles by name, any case', () => {
    expect(roleChipOf('Owner').icon).toBe(Crown);
    expect(roleChipOf(' editor ').tone).toContain('bg-tone-butter');
  });

  it('keeps a custom role neutral', () => {
    const chip = roleChipOf('Moderator');
    expect(chip.icon).toBe(Tag);
    expect(chip.tone).toContain('bg-muted');
  });
});
