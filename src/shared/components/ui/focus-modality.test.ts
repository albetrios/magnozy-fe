import { describe, expect, it } from 'vitest';

import { installFocusModality } from './focus-modality.ts';

describe('installFocusModality', () => {
  it('marks the last input’s kind on the root element', () => {
    installFocusModality();
    installFocusModality(); // idempotent
    const root = document.documentElement;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(root.dataset.input).toBe('keyboard');
    document.dispatchEvent(new Event('pointerdown'));
    expect(root.dataset.input).toBe('pointer');
    // A bare modifier is not keyboard navigation.
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }));
    expect(root.dataset.input).toBe('pointer');
  });
});
