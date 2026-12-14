import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactFixture } from '../../shared/audience.fixtures.ts';
import { defaultVisibility } from './audience-columns.tsx';
import { AudienceTable } from './AudienceTable.tsx';

function renderTable(onOpen = vi.fn()) {
  renderWithProviders(
    <AudienceTable
      contacts={[contactFixture()]}
      properties={[]}
      tagTones={new Map()}
      visibility={defaultVisibility()}
      activeId={undefined}
      canWrite
      canDelete
      onOpen={onOpen}
      onBulkTag={vi.fn()}
      onBulkExport={vi.fn()}
      onBulkDelete={vi.fn()}
      empty={<p>Nobody</p>}
      countLabel="1 person"
      hasNextPage={false}
      isFetchingNextPage={false}
      fetchNextPage={vi.fn()}
      refreshing={false}
    />,
  );
  return onOpen;
}

describe('AudienceTable', () => {
  it('shows a contact with its email and tag', async () => {
    renderTable();
    expect(await screen.findByText('@sunny')).toBeInTheDocument();
    expect(screen.getByText('sunny@example.com')).toBeInTheDocument();
    expect(screen.getByText('vip')).toBeInTheDocument();
  });

  it('opens a contact on row click', async () => {
    const onOpen = renderTable();
    fireEvent.click(await screen.findByText('@sunny'));
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 'ct_1' }));
  });

  it('hides the default-hidden columns', async () => {
    renderTable();
    await screen.findByText('@sunny');
    expect(
      screen.queryByRole('columnheader', { name: /followers/i }),
    ).not.toBeInTheDocument();
  });
});
