import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ContactTags } from './ContactTags.tsx';

describe('ContactTags', () => {
  it('adds a new tag, normalised, and ignores a duplicate', async () => {
    const onAdd = vi.fn();
    renderWithProviders(
      <ContactTags
        tags={['vip']}
        tagTones={new Map()}
        canWrite
        busy={false}
        onAdd={onAdd}
        onRemove={vi.fn()}
      />,
    );
    const input = await screen.findByTestId('contact-tag-input');
    fireEvent.change(input, { target: { value: ' Gold ' } });
    fireEvent.click(screen.getByTestId('contact-tag-add'));
    expect(onAdd).toHaveBeenCalledWith('gold');
    fireEvent.change(input, { target: { value: 'VIP' } });
    fireEvent.click(screen.getByTestId('contact-tag-add'));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('removes a tag', async () => {
    const onRemove = vi.fn();
    renderWithProviders(
      <ContactTags
        tags={['vip']}
        tagTones={new Map()}
        canWrite
        busy={false}
        onAdd={vi.fn()}
        onRemove={onRemove}
      />,
    );
    fireEvent.click(await screen.findByTestId('contact-tag-remove-vip'));
    expect(onRemove).toHaveBeenCalledWith('vip');
  });

  it('gives a viewer no add or remove', async () => {
    renderWithProviders(
      <ContactTags
        tags={['vip']}
        tagTones={new Map()}
        canWrite={false}
        busy={false}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
      />,
    );
    expect(await screen.findByText('vip')).toBeInTheDocument();
    expect(screen.queryByTestId('contact-tag-input')).not.toBeInTheDocument();
  });
});
