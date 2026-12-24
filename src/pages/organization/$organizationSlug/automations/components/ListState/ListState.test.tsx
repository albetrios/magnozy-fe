import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ListState, type ListStateProps } from './ListState.tsx';

const props = (over: Partial<ListStateProps> = {}): ListStateProps => ({
  state: 'ready',
  isRetrying: false,
  onRetry: vi.fn(),
  empty: null,
  canCreate: true,
  onNew: vi.fn(),
  onShowAll: vi.fn(),
  onShowNotAnswering: vi.fn(),
  children: <p>rows</p>,
  ...over,
});

describe('ListState', () => {
  it('shows the rows when there are some', async () => {
    renderWithProviders(<ListState {...props()} />);
    expect(await screen.findByText('rows')).toBeInTheDocument();
  });

  it('shows skeleton rows while loading', async () => {
    renderWithProviders(<ListState {...props({ state: 'loading' })} />);
    expect(await screen.findByTestId('automations-skeleton')).toBeInTheDocument();
  });

  it('clears the filters from the filtered empty state', async () => {
    const p = props({ empty: 'search' });
    renderWithProviders(<ListState {...p} />);
    fireEvent.click(await screen.findByTestId('automations-show-all'));
    expect(p.onShowAll).toHaveBeenCalled();
  });

  it('points to Not answering when every live automation is held back', async () => {
    const p = props({ empty: 'heldBack' });
    renderWithProviders(<ListState {...p} />);
    expect(
      await screen.findByText('Nothing live is answering right now'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('automations-show-not-answering'));
    expect(p.onShowNotAnswering).toHaveBeenCalled();
  });

  it('hides New automation from viewers on the fresh state', async () => {
    renderWithProviders(<ListState {...props({ empty: 'fresh', canCreate: false })} />);
    await screen.findByTestId('automations-empty');
    expect(screen.queryByTestId('automations-empty-new')).not.toBeInTheDocument();
  });
});
