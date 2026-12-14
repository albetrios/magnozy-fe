import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { tagFixture } from '../../shared/audience.fixtures.ts';
import { ManageTagsDialog } from './ManageTagsDialog.tsx';

const { updateContactTag } = vi.hoisted(() => ({
  updateContactTag: vi.fn(async () => undefined),
}));

vi.mock('../../shared/audience-api.ts', () => ({
  updateContactTag,
  mergeContactTags: vi.fn(),
  deleteContactTag: vi.fn(),
}));

describe('ManageTagsDialog', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it('lists tags and recolours one', async () => {
    renderWithProviders(
      <ManageTagsDialog
        open
        onOpenChange={vi.fn()}
        accountId="cha_1"
        tags={[tagFixture()]}
        canWrite
      />,
    );
    expect(await screen.findByTestId('audience-tag-vip')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'Blue' }));
    // The mutation runs its function a tick after the click.
    await waitFor(() =>
      expect(updateContactTag).toHaveBeenCalledWith('ctg_1', { color: 'blue' }),
    );
  });

  it('shows a viewer the tags without actions', async () => {
    renderWithProviders(
      <ManageTagsDialog
        open
        onOpenChange={vi.fn()}
        accountId="cha_1"
        tags={[tagFixture()]}
        canWrite={false}
      />,
    );
    expect(await screen.findByTestId('audience-tag-vip')).toBeInTheDocument();
    expect(screen.queryByTestId('audience-tag-create')).not.toBeInTheDocument();
  });

  it('shows a skeleton while the tags load, never "No tags yet"', async () => {
    renderWithProviders(
      <ManageTagsDialog
        open
        onOpenChange={vi.fn()}
        accountId="cha_1"
        tags={[]}
        canWrite
        loading
      />,
    );
    expect(await screen.findByTestId('audience-tags-loading')).toBeInTheDocument();
    expect(screen.queryByText(/No tags yet/)).not.toBeInTheDocument();
  });
});
