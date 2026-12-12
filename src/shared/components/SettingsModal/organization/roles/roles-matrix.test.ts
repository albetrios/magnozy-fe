import { describe, expect, it } from 'vitest';

import { rolePips, roleScore } from './roles-matrix.ts';

describe('roles-matrix', () => {
  it('scores each role out of ten', () => {
    expect(roleScore('owner')).toEqual({ allowed: 10, total: 10 });
    expect(roleScore('admin')).toEqual({ allowed: 9, total: 10 });
    expect(roleScore('editor')).toEqual({ allowed: 5, total: 10 });
    expect(roleScore('viewer')).toEqual({ allowed: 2, total: 10 });
  });

  it('lays out one pip per permission', () => {
    expect(rolePips('viewer')).toHaveLength(10);
    expect(rolePips('viewer').filter(Boolean)).toHaveLength(2);
  });
});
