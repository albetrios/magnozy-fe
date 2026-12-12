import { describe, expect, it } from 'vitest';

import type { AppNavEntry } from '@/shared/hooks/useAppNav/index.ts';
import { House } from '@/shared/icons/index.ts';

import { shellNavModel } from './shell-nav.ts';

function entry(section: AppNavEntry['section']): AppNavEntry {
  return {
    id: section,
    section,
    to: `/organization/$organizationSlug/${section}`,
    icon: House,
    labelNs: 'app',
    labelKey: `sections.${section}.label`,
  };
}

const ALL = [
  entry('automations'),
  entry('inbox'),
  entry('audience'),
  entry('broadcasts'),
  entry('dashboard'),
];

describe('shellNavModel (launch §3.2)', () => {
  it('keeps the first four items in nav order, with their tones', () => {
    const nav = shellNavModel(ALL, '/organization/acme/inbox');
    expect(nav.items.map((item) => item.section)).toEqual([
      'automations',
      'inbox',
      'audience',
      'broadcasts',
    ]);
    expect(nav.items[0]?.tone).toBe('lavender');
  });

  it('marks the item the URL is in', () => {
    expect(shellNavModel(ALL, '/organization/acme/inbox/c1').current?.section).toBe(
      'inbox',
    );
  });

  it('has no current item outside the four', () => {
    expect(shellNavModel(ALL, '/organization/acme/dashboard').current).toBeNull();
  });
});
