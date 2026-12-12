import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { CreatePropertyDialog } from './CreatePropertyDialog.tsx';

describe('CreatePropertyDialog', () => {
  it('creates a text property', async () => {
    const onSubmit = vi.fn(async () => undefined);
    renderWithProviders(
      <CreatePropertyDialog
        open
        onOpenChange={vi.fn()}
        busy={false}
        onSubmit={onSubmit}
      />,
    );
    fireEvent.change(await screen.findByTestId('audience-property-name'), {
      target: { value: 'Plan interest' },
    });
    fireEvent.click(screen.getByTestId('audience-property-submit'));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        label: 'Plan interest',
        type: 'text',
        options: '',
      }),
    );
  });

  it('asks for a name first', async () => {
    const onSubmit = vi.fn(async () => undefined);
    renderWithProviders(
      <CreatePropertyDialog
        open
        onOpenChange={vi.fn()}
        busy={false}
        onSubmit={onSubmit}
      />,
    );
    fireEvent.click(await screen.findByTestId('audience-property-submit'));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
