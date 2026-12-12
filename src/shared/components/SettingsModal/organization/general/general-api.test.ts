import { describe, expect, it } from 'vitest';

import { firstName, matchesWorkspaceName, workspaceNameSchema } from './general-api.ts';

describe('general-api', () => {
  it('caps the name at 40 and refuses blanks', () => {
    expect(workspaceNameSchema.safeParse('  Acme  ').success).toBe(true);
    expect(workspaceNameSchema.safeParse('   ').success).toBe(false);
    expect(workspaceNameSchema.safeParse('x'.repeat(41)).success).toBe(false);
  });

  it('matches the typed name exactly', () => {
    expect(matchesWorkspaceName("Nora's Studio", "Nora's Studio")).toBe(true);
    expect(matchesWorkspaceName("nora's studio", "Nora's Studio")).toBe(false);
    expect(matchesWorkspaceName('', '')).toBe(false);
  });

  it('takes the first name', () => {
    expect(firstName('Priya Shah')).toBe('Priya');
  });
});
