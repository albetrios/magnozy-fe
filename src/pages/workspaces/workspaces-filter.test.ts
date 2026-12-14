import { describe, expect, it } from 'vitest';

import { filterWorkspaces } from './workspaces-filter.ts';

const rows = [
  { name: "Nora's Studio" },
  { name: 'Studio Collective' },
  { name: 'Homegrown Farm' },
];

describe('filterWorkspaces', () => {
  it('keeps every row for an empty or blank query', () => {
    expect(filterWorkspaces(rows, '   ')).toHaveLength(3);
  });

  it('matches a trimmed substring in any case, keeping the order', () => {
    expect(filterWorkspaces(rows, ' studio ').map((row) => row.name)).toEqual([
      "Nora's Studio",
      'Studio Collective',
    ]);
    expect(filterWorkspaces(rows, 'zzz')).toEqual([]);
  });
});
