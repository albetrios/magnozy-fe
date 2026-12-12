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

  it('schedules a deferred delete on confirm (D34)', async () => {
    const scheduleDeletion = vi.fn();
    renderWithProviders(
      <BulkDialogs
        accountId="cha_1"
        tags={[]}
        tagging={null}
        onTaggingChange={vi.fn()}
        deleting={[contactFixture()]}
        onDeletingChange={vi.fn()}
        scheduleDeletion={scheduleDeletion}
      />,
    );
    fireEvent.click(await screen.findByTestId('confirm-dialog-accept'));
    expect(scheduleDeletion).toHaveBeenCalledWith(
      expect.objectContaining({ ids: ['ct_1'] }),
    );
  });
});
