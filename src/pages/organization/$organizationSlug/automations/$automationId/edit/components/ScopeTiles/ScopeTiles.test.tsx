import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Clock } from '@/shared/icons/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ScopeTiles } from './ScopeTiles.tsx';

describe('ScopeTiles', () => {
  it('picks a tile', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <ScopeTiles
        label="Someone comments on"
        value="any"
        tiles={[
          { value: 'any', label: 'Any post', icon: Clock },
          { value: 'next', label: 'Next post', icon: Clock },
        ]}
        onChange={onChange}
        testId={(value) => `tile-${value}`}
      />,
    );
    // The test id sits on the visible tile label; its radio holds the state.
    const tile = (await screen.findByTestId('tile-any')) as HTMLLabelElement;
    expect(tile.control).toBeChecked();
    fireEvent.click(screen.getByTestId('tile-next'));
    expect(onChange).toHaveBeenCalledWith('next');
  });
});
