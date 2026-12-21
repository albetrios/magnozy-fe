import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactFixture } from '../../shared/audience.fixtures.ts';
import { defaultVisibility } from './audience-columns.tsx';
import { AudienceTable } from './AudienceTable.tsx';

// The selection and its bulk bar are desktop-only (phones use Select mode).
vi.mock('@/shared/hooks/useViewportTier/index.ts', () => ({
  useViewportTier: () => 'desktop',
}));

function renderTable(onOpen = vi.fn(), { canExport = true } = {}) {
  renderWithProviders(
    <AudienceTable
      contacts={[contactFixture()]}
      properties={[]}
      tagTones={new Map()}
      visibility={defaultVisibility()}
      activeId={undefined}
      canWrite
      canDelete
      canExport={canExport}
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

  it('offers Export on the bulk bar only to a member who may export (#53)', async () => {
    const user = userEvent.setup();
    renderTable(vi.fn(), { canExport: false });
    await screen.findByText('@sunny');
    await user.click(screen.getByTestId('audience-table-select-row'));
    expect(await screen.findByTestId('audience-table-bulk-bar')).toBeInTheDocument();
    expect(screen.queryByTestId('audience-table-bulk-export')).not.toBeInTheDocument();
    expect(screen.getByTestId('audience-table-bulk-delete')).toBeInTheDocument();
  });

  it('keeps Export on the bulk bar for an Owner or Admin', async () => {
    const user = userEvent.setup();
    renderTable();
    await screen.findByText('@sunny');
    await user.click(screen.getByTestId('audience-table-select-row'));
    expect(await screen.findByTestId('audience-table-bulk-export')).toBeInTheDocument();
  });
});
