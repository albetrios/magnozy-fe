import { afterEach, describe, expect, it } from 'vitest';

import {
  connectReturnOf,
  connectReturnTarget,
  isOtherBrowserGrant,
} from './connect-return.ts';

const stash = (returnTo: string) =>
  JSON.stringify({ organizationSlug: 'acme', returnTo, kind: 'connect' });

describe('connectReturnTarget', () => {
  it('appends Meta code and state to the stashed connect sheet address', () => {
    const { returnTo } = connectReturnOf('acme', 'automations');
    expect(connectReturnTarget(stash(returnTo), '?code=c1&state=s1')).toBe(
      '/organization/acme/connect?stage=grant&from=automations&code=c1&state=s1',
    );
  });

  it('keeps a Settings hash after the appended params', () => {
    expect(
      connectReturnTarget(
        stash('/organization/acme/automations#settings/organization/connected-accounts'),
        '?error=access_denied&error_reason=user_denied',
      ),
    ).toBe(
      '/organization/acme/automations?error=access_denied&error_reason=user_denied#settings/organization/connected-accounts',
    );
  });

  it('falls back to / when nothing usable was stashed', () => {
    expect(connectReturnTarget(null, '?code=c')).toBe('/');
    expect(connectReturnTarget('not json', '?code=c')).toBe('/');
    expect(connectReturnTarget(stash('https://evil.example/x'), '?code=c')).toBe('/');
    expect(connectReturnTarget(stash('//evil.example/x'), '?code=c')).toBe('/');
  });

  it('drops params Meta did not send and ignores unrelated ones', () => {
    expect(connectReturnTarget(stash('/onboarding?stage=grant'), '?state=s&utm=x')).toBe(
      '/onboarding?stage=grant&state=s',
    );
  });
});

describe('isOtherBrowserGrant', () => {
  afterEach(() => window.sessionStorage.clear());

  it('is true for a granted answer with nothing stashed in this tab', () => {
    expect(isOtherBrowserGrant('?code=c&state=s')).toBe(true);
  });

  it('is false once this tab stashed where the answer belongs', () => {
    window.sessionStorage.setItem(
      'magnozy-channel-connect-return',
      stash('/organization/acme/connect'),
    );
    expect(isOtherBrowserGrant('?code=c&state=s')).toBe(false);
  });

  it('is false for a cancel or error answer, which carries no code', () => {
    expect(isOtherBrowserGrant('?error=access_denied')).toBe(false);
  });
});
