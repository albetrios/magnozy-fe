import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { START_OPTIONS, startOptionOf } from '../../start-catalog.ts';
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

  it('shows @mention as "Coming soon" and picks nothing — it waits on Meta (bug 49)', async () => {
    const option = START_OPTIONS.find((candidate) => candidate.id === 'mention');
    if (!option) throw new Error('missing option');
    const onPick = vi.fn();
    renderWithProviders(<StartRow option={option} index={0} onPick={onPick} />);
    const row = await screen.findByTestId('new-automation-row-mention');
    expect(row).toHaveAttribute('aria-disabled', 'true');
    expect(row).toHaveTextContent('Coming soon');
    expect(row).toHaveTextContent(
      "Waiting on Meta's approval — not ready to go live yet.",
    );
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: 'Enter' });
    expect(onPick).not.toHaveBeenCalled();
  });
});
