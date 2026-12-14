import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AUTOMATIONS_ONLY_NAV } from '@/tests/utils/app-nav-fixture.ts';

import { useAppCommandGroups } from './app-command-groups.ts';

function groupsFor(query: string, go = vi.fn()) {
  const { result } = renderHook(() =>
    useAppCommandGroups({
      query,
      organizationSlug: 'acme',
      navEntries: AUTOMATIONS_ONLY_NAV.entries,
      go,
    }),
  );
  return result.current.groups;
}

describe('useAppCommandGroups', () => {
  it('offers nothing before the member types', () => {
    expect(groupsFor('')).toEqual([]);
    expect(groupsFor('   ')).toEqual([]);
  });

  it('lists a matching section under "Go to" and opens it in the organization', () => {
    const go = vi.fn();
    const groups = groupsFor('auto', go);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.heading).toBe('Go to');
    const row = groups[0]?.rows[0];
    expect(row).toMatchObject({
      label: 'Automations',
      testId: 'command-palette-go-to-automations',
    });
    row?.onSelect();
    expect(go).toHaveBeenCalledWith({
      to: '/organization/$organizationSlug/automations',
      params: { organizationSlug: 'acme' },
    });
  });

  it('drops the group when no section matches', () => {
    expect(groupsFor('zzz')).toEqual([]);
    // The retired Dashboard section (D69) is no destination any more.
    expect(groupsFor('dash')).toEqual([]);
  });
});
