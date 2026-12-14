import { describe, expect, it } from 'vitest';

import { connectPreviewOf, previewSeedOf } from './connect-preview.ts';

describe('connect preview', () => {
  it('accepts known previews only', () => {
    expect(connectPreviewOf('several')).toBe('several');
    expect(connectPreviewOf('nope')).toBeUndefined();
    expect(connectPreviewOf(3)).toBeUndefined();
  });

  it('seeds the choose stage with the shared accounts', () => {
    const seed = previewSeedOf('several', 'choose');
    expect(seed.result?.accounts.length).toBeGreaterThan(1);
    expect(seed.failure).toBeNull();
  });

  it('seeds an error preview with its kind', () => {
    expect(previewSeedOf('expired', 'error').failure?.kind).toBe('expired');
  });
});
