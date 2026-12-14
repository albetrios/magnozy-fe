import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PostPicker } from './PostPicker.tsx';

vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: { id: 'cha_1', handle: 'studio' } }),
}));

vi.mock('../../edit.api.ts', () => ({
  listPickableMedia: vi.fn(async () => [
    { id: '17890001', kind: 'carousel', position: 1 },
    { id: '17890002', kind: 'reel', position: 2 },
    { id: '17890003', kind: 'photo', position: 3 },
  ]),
}));

describe('PostPicker', () => {
  it('filters the grid and picks a post', async () => {
    const onChange = vi.fn();
    renderWithProviders(<PostPicker value="" onChange={onChange} />);
    fireEvent.click(await screen.findByRole('radio', { name: 'Reel 2' }));
    expect(onChange).toHaveBeenCalledWith('17890002');
    fireEvent.click(screen.getByRole('radio', { name: 'Reels' }));
    expect(screen.queryByRole('radio', { name: 'Post 1' })).not.toBeInTheDocument();
  });
});
