import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BulkTagDialog } from './BulkTagDialog.tsx';

describe('BulkTagDialog', () => {
  it('adds a typed tag, normalised', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(
      <BulkTagDialog
        open
        onOpenChange={vi.fn()}
        count={2}
        tags={[]}
        busy={false}
        onSubmit={onSubmit}
      />,
    );
    fireEvent.change(await screen.findByTestId('audience-bulk-tag-input'), {
      target: { value: ' VIP ' },
    });
    fireEvent.click(screen.getByTestId('audience-bulk-add'));
    expect(onSubmit).toHaveBeenCalledWith('add_tag', 'vip');
  });

  it('does not submit an empty tag', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(
      <BulkTagDialog
        open
        onOpenChange={vi.fn()}
        count={2}
        tags={[]}
        busy={false}
        onSubmit={onSubmit}
      />,
    );
    fireEvent.click(await screen.findByTestId('audience-bulk-remove'));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
