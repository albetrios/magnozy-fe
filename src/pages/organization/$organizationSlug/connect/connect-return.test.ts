import { describe, expect, it } from 'vitest';

import {
  CONNECT_RETURN_KEY,
  connectReturnOf,
  stashConnectReturn,
} from './connect-return.ts';

describe('connect return', () => {
  it('returns to the grant stage, keeping the page underneath', () => {
    const value = connectReturnOf('acme', '/organization/acme/inbox');
    expect(value.returnTo).toBe(
      '/organization/acme/connect?stage=grant&from=%2Forganization%2Facme%2Finbox',
    );
    stashConnectReturn(value);
    expect(JSON.parse(window.sessionStorage.getItem(CONNECT_RETURN_KEY) ?? '{}')).toEqual(
      value,
    );
  });
});
