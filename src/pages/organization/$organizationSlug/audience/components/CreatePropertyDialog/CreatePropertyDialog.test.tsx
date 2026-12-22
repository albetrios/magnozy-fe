import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it('previews and counts the options that will be saved (#51)', async () => {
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
      target: { value: 'સ્તર' },
    });
    await userEvent.click(screen.getByTestId('audience-property-type'));
    await userEvent.click(await screen.findByRole('option', { name: 'One of a list' }));
    const optionsField = await screen.findByTestId('audience-property-options');
    // Two parts, one label: only one option would be saved.
    fireEvent.change(optionsField, { target: { value: 'ચાંદી, ચાંદી' } });
    fireEvent.click(screen.getByTestId('audience-property-submit'));
    expect(await screen.findByText('Add at least two options')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    // Options in any script are kept and previewed as typed.
    fireEvent.change(optionsField, { target: { value: 'Gold, ચાંદી, સોનું' } });
    for (const label of ['Gold', 'ચાંદી', 'સોનું']) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    fireEvent.click(screen.getByTestId('audience-property-submit'));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        label: 'સ્તર',
        type: 'one_of',
        options: 'Gold, ચાંદી, સોનું',
      }),
    );
  });
});
