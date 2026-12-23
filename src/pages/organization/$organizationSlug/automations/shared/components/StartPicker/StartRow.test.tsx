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

  it('says which plan a ready-made one needs when the plan lacks its step (AU-L3)', async () => {
    const email = startOptionOf('recipe-email');
    const link = startOptionOf('recipe-link');
    if (!(email && link)) throw new Error('missing option');
    const locks = new Set(['email_ask'] as const);
    renderWithProviders(
      <>
        <StartRow option={email} index={0} locks={locks} onPick={vi.fn()} />
        <StartRow option={link} index={1} locks={locks} onPick={vi.fn()} />
      </>,
    );
    expect(
      await screen.findByTestId('new-automation-row-recipe-email'),
    ).toHaveTextContent('Creator plan');
    expect(screen.getByTestId('new-automation-row-recipe-link')).not.toHaveTextContent(
      'Creator plan',
    );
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
