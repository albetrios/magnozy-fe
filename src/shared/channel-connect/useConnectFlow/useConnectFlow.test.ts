import { describe, expect, it } from 'vitest';

import { connectHref } from '@/shared/channel-connect/connect-return.ts';
import { metaReturnOf } from '@/shared/channel-connect/connect-stage.ts';

describe('metaReturnOf', () => {
  it('reads the code, the cancel, or nothing', () => {
    expect(metaReturnOf({ code: 'c', state: 's' })).toEqual({ code: 'c', state: 's' });
    expect(metaReturnOf({ state: 's', error: 'access_denied' })).toEqual({
      state: 's',
      error: 'access_denied',
    });
    expect(metaReturnOf({ code: 'c' })).toBeNull();
  });
});

describe('connectHref', () => {
  it('keeps where the sheet was opened over', () => {
    expect(connectHref('acme', 'choose', '/organization/acme/inbox')).toBe(
      '/organization/acme/connect?stage=choose&from=%2Forganization%2Facme%2Finbox',
    );
  });
});
