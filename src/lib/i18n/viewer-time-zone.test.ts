import { describe, expect, it } from 'vitest';

import { viewerTimeZone } from './viewer-time-zone.ts';

describe('viewerTimeZone', () => {
  it("reads the viewer's zone: the one chosen in Appearance, else this device's (bug 2)", () => {
    expect(viewerTimeZone('America/New_York')).toBe('America/New_York');
    expect(viewerTimeZone('auto')).toBe(
      new Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
  });
});
