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
});
