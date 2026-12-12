import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PlaceNav } from './PlaceNav.tsx';

describe('PlaceNav', () => {
  it('selects a place', async () => {
    const onPlace = vi.fn();
    renderWithProviders(<PlaceNav place="post" panelId="pane" onPlace={onPlace} />);
    fireEvent.click(await screen.findByTestId('new-automation-place-live'));
    expect(onPlace).toHaveBeenCalledWith('live');
  });

  it('selects nothing while searching', async () => {
    renderWithProviders(<PlaceNav place={null} panelId="pane" onPlace={vi.fn()} />);
    expect(await screen.findByTestId('new-automation-place-post')).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });
});
