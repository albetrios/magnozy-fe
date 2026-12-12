import { describe, expect, it } from 'vitest';

import { APP_SECTION_ORDER, appSectionForPath, isAppSection } from './app-sections.ts';

describe('app sections', () => {
  it('lists the four nav items first, in nav order (launch §3.2)', () => {
    expect(APP_SECTION_ORDER.slice(0, 4)).toEqual([
      'automations',
      'inbox',
      'audience',
      'broadcasts',
    ]);
  });

  it('recognises a section and rejects anything else', () => {
    expect(isAppSection('automations')).toBe(true);
    expect(isAppSection('broadcasts')).toBe(true);
    // The Dashboard section is retired (D69): its old segment names no section.
    expect(isAppSection('dashboard')).toBe(false);
    expect(isAppSection('constructor')).toBe(false);
    expect(isAppSection('contacts')).toBe(false);
  });
});

describe('appSectionForPath', () => {
  it('reads the section from the first segment under the organization', () => {
    expect(appSectionForPath('/organization/acme/automations')).toBe('automations');
    expect(appSectionForPath('/organization/acme/inbox?x=1')).toBe('inbox');
    expect(appSectionForPath('/organization/acme/audience/c_1')).toBe('audience');
  });

  it('is null outside a section', () => {
    expect(appSectionForPath('/organization/acme')).toBeNull();
    expect(appSectionForPath('/organization/acme/constructor')).toBeNull();
    expect(appSectionForPath('/organization/acme/dashboard')).toBeNull();
    expect(appSectionForPath('/login')).toBeNull();
  });
});
