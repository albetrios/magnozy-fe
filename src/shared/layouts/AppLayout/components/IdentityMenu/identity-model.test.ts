import { describe, expect, it } from 'vitest';

import { resolveIdentity } from './identity-model.ts';

const ACCOUNTS = [
  { id: 'a', name: 'Nora Bakes', handle: 'norabakes' },
  { id: 'b', name: 'Nora Studio', handle: 'norastudio' },
];

describe('resolveIdentity', () => {
  it('shows the workspace alone before any account is connected', () => {
    expect(resolveIdentity([], null, 'Acme')).toEqual({
      account: null,
      title: 'Acme',
      subLine: null,
    });
  });

  it('shows the wanted account with "@handle · workspace"', () => {
    const shown = resolveIdentity(ACCOUNTS, 'b', 'Acme');
    expect(shown.title).toBe('Nora Studio');
    expect(shown.subLine).toBe('@norastudio · Acme');
  });

  it('falls back to the first account when the wanted one is gone', () => {
    expect(resolveIdentity(ACCOUNTS, 'zzz', 'Acme').account?.id).toBe('a');
  });
});
