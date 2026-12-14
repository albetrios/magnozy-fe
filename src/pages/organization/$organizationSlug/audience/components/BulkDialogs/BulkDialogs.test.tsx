import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactFixture } from '../../shared/audience.fixtures.ts';
import { BulkDialogs } from './BulkDialogs.tsx';

vi.mock('../../shared/audience-api.ts', () => ({
  bulkTag: vi.fn(),
  bulkDelete: vi.fn(),
}));

describe('BulkDialogs', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it('starts an undoable delete on confirm (B17)', async () => {
    const startDeletion = vi.fn();
    renderWithProviders(
      <BulkDialogs
        accountId="cha_1"
        tags={[]}
        tagging={null}
        onTaggingChange={vi.fn()}
        deleting={[contactFixture()]}
        onDeletingChange={vi.fn()}
        startDeletion={startDeletion}
      />,
    );
    fireEvent.click(await screen.findByTestId('confirm-accept'));
    expect(startDeletion).toHaveBeenCalledWith(
      expect.objectContaining({ ids: ['ct_1'] }),
    );
  });
});
