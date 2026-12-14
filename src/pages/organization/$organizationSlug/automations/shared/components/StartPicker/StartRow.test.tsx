import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { startOptionOf } from '../../start-catalog.ts';
import { StartRow } from './StartRow.tsx';

describe('StartRow', () => {
  it('picks its option', async () => {
    const option = startOptionOf('recipe-link');
    if (!option) throw new Error('missing option');
    const onPick = vi.fn();
    renderWithProviders(<StartRow option={option} index={0} onPick={onPick} />);
    fireEvent.click(await screen.findByTestId('new-automation-row-recipe-link'));
    expect(onPick).toHaveBeenCalledWith(option);
  });
});
