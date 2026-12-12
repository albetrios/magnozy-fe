import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { BroadcastsEmpty } from './BroadcastsEmpty.tsx';

describe('BroadcastsEmpty', () => {
  it('offers New broadcast to writers when there are none', () => {
    const onCreate = vi.fn();
    render(<BroadcastsEmpty reason="none" canWrite onCreate={onCreate} />);
    fireEvent.click(screen.getByTestId('broadcasts-empty-create'));
    expect(onCreate).toHaveBeenCalled();
  });

  it('has no button for a status with nothing in it', () => {
    render(<BroadcastsEmpty reason="status" canWrite onCreate={vi.fn()} />);
    expect(screen.queryByTestId('broadcasts-empty-create')).not.toBeInTheDocument();
  });
});
