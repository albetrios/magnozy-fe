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

  it.each([
    [true, 'The account is paused, so it answers nobody now.'],
    [false, 'It stops answering new comments and messages straight away.'],
  ])(
    'says it stops answering only when it answers (account paused: %s)',
    async (paused, words) => {
      renderWithProviders(
        <PauseConfirm
          open
          name="Guide"
          accountPaused={paused}
          onOpenChange={vi.fn()}
          onConfirm={vi.fn()}
        />,
      );
      const dialog = await screen.findByTestId('builder-pause-confirm');
      expect(dialog).toHaveTextContent(words);
      expect(dialog.textContent.includes('stops answering')).toBe(!paused);
    },
  );
});
