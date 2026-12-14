import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PauseConfirm } from './PauseConfirm.tsx';

describe('PauseConfirm', () => {
  it('pauses keeping follow-ups by default, or cancelling them when unticked', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    renderWithProviders(
      <PauseConfirm open name="Guide" onOpenChange={vi.fn()} onConfirm={onConfirm} />,
    );
    expect(await screen.findByText('Pause “Guide”?')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('builder-pause-keep'));
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(onConfirm).toHaveBeenCalledWith('cancel');
  });
});
