import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { GoLiveLayer } from './GoLiveLayer.tsx';
import { HeaderStatusButtons } from './HeaderStatusButtons.tsx';

describe('HeaderStatusButtons', () => {
  it('offers Pause while live and Go live otherwise', async () => {
    const onPause = vi.fn();
    const { rerender } = renderWithProviders(
      <HeaderStatusButtons
        status="live"
        busy={false}
        onGoLive={vi.fn()}
        onPause={onPause}
      />,
    );
    fireEvent.click(await screen.findByTestId('builder-pause'));
    expect(onPause).toHaveBeenCalled();
    rerender(
      <HeaderStatusButtons
        status="draft"
        busy={false}
        onGoLive={vi.fn()}
        onPause={onPause}
      />,
    );
    expect(screen.getByTestId('builder-golive')).toBeInTheDocument();
  });
});

describe('GoLiveLayer', () => {
  it('confirms going live', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    renderWithProviders(
      <GoLiveLayer
        name="Guide"
        asking
        onAskingChange={vi.fn()}
        onConfirm={onConfirm}
        celebrating={false}
        onCelebrated={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByTestId('builder-golive-confirm'));
    expect(onConfirm).toHaveBeenCalled();
  });
});
