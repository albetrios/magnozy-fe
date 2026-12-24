import { describe, expect, it } from 'vitest';

import { resolveIdentity, toIdentityAccount } from './identity-model.ts';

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
    expect(shown.subLine).toEqual({ handle: '@norastudio', workspace: 'Acme' });
  });

  it('leaves the workspace off the second line with one workspace', () => {
    expect(resolveIdentity(ACCOUNTS, 'b', 'Acme', false).subLine).toEqual({
      handle: '@norastudio',
      workspace: null,
    });
  });

  it('falls back to the first account when the wanted one is gone', () => {
    expect(resolveIdentity(ACCOUNTS, 'zzz', 'Acme').account?.id).toBe('a');
  });
});

describe('toIdentityAccount', () => {
  it('names the account by its handle and flags one in error', () => {
    expect(
      toIdentityAccount({
        id: 'cha_1',
        handle: 'nora.studio',
        status: 'error',
        connectionId: 'chc_1',
        pictureUrl: null,
        isPaused: true,
      }),
    ).toEqual({
      id: 'cha_1',
      name: 'nora.studio',
      handle: 'nora.studio',
      needsReconnect: true,
      isPaused: true,
    });
  });
});
