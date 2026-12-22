import { describe, expect, it } from 'vitest';

import { validateConnectSearch } from './connect.search.ts';

describe('validateConnectSearch', () => {
  it('keeps a known stage and Meta return', () => {
    expect(
      validateConnectSearch({ stage: 'grant', code: 'abc', state: 's' }),
    ).toMatchObject({
      stage: 'grant',
      code: 'abc',
      state: 's',
    });
  });

  it('drops unknown stages and outside return paths', () => {
    const search = validateConnectSearch({
      stage: 'nope',
      from: 'https://evil.example/x',
    });
    expect(search.stage).toBeUndefined();
    expect(search.from).toBeUndefined();
    expect(validateConnectSearch({ from: '/organization/acme/inbox' }).from).toBe(
      '/organization/acme/inbox',
    );
  });

  it('keeps a Settings page opened over a list with a long search (bug 8)', () => {
    const from = `/organization/acme/automations?q=${encodeURIComponent('फ़ॉलोअर'.repeat(8))}#settings/organization/connected-accounts/cha_1`;
    expect(from.length).toBeGreaterThan(300);
    expect(validateConnectSearch({ from }).from).toBe(from);
    const oversized = `${from}${'a'.repeat(2000)}`;
    expect(validateConnectSearch({ from: oversized }).from).toBeUndefined();
  });
});
