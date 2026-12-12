import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ColumnsPicker } from './ColumnsPicker.tsx';

const COLUMNS = [
  { id: 'contact', label: 'Contact', locked: true },
  { id: 'followers', label: 'Followers' },
];

describe('ColumnsPicker', () => {
  it('ticks a column on and resets', async () => {
    const onToggle = vi.fn();
    const onReset = vi.fn();
    renderWithProviders(
      <ColumnsPicker
        columns={COLUMNS}
        visibility={{ followers: false }}
        onToggle={onToggle}
        onReset={onReset}
      />,
    );
    fireEvent.click(await screen.findByTestId('audience-columns'));
    fireEvent.click(await screen.findByTestId('audience-column-followers'));
    expect(onToggle).toHaveBeenCalledWith('followers', true);
    expect(screen.getByTestId('audience-column-contact')).toBeDisabled();
    fireEvent.click(screen.getByTestId('audience-columns-reset'));
    expect(onReset).toHaveBeenCalled();
  });
});
