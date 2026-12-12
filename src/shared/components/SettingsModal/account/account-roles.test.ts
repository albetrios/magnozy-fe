import { describe, expect, it } from 'vitest';

import { roleLook } from './account-roles.ts';

describe('roleLook', () => {
  it('maps the four fixed roles', () => {
    expect(roleLook('Owner').key).toBe('owner');
    expect(roleLook('admin').tone).toBe(0);
    expect(roleLook('Viewer').key).toBe('viewer');
  });

  it('falls back for an unknown role', () => {
    expect(roleLook('Custom').key).toBeNull();
    expect(roleLook(undefined).key).toBeNull();
  });
});
