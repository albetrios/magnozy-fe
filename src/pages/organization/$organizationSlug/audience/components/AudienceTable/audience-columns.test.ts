import { describe, expect, it } from 'vitest';

import { orderColumns } from './audience-columns.tsx';

describe('orderColumns', () => {
  const idOf = (item: { id: string }) => item.id;
  const items = [{ id: 'contact' }, { id: 'email' }, { id: 'phone' }, { id: 'tags' }];

  it('follows the saved order, contact first, the rest in place', () => {
    expect(orderColumns(items, ['tags', 'email'], idOf).map(idOf)).toEqual([
      'contact',
      'tags',
      'email',
      'phone',
    ]);
  });

  it('keeps the original order without a saved one', () => {
    expect(orderColumns(items, [], idOf).map(idOf)).toEqual(items.map(idOf));
  });
});
