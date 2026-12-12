import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { NavBadge } from './NavBadge.tsx';

describe('NavBadge', () => {
  it('shows the count and names it for screen readers', async () => {
    renderWithProviders(<NavBadge value={{ count: 3, kind: 'unread' }} />);
    const badge = await screen.findByTestId('nav-badge-unread');
    expect(badge).toHaveTextContent('3');
    expect(badge).toHaveTextContent('3 unread conversations');
    expect(badge).toHaveClass('bg-count-unread');
  });

  it('uses the lilac pill for live automations', async () => {
    renderWithProviders(<NavBadge value={{ count: 1, kind: 'live' }} />);
    expect(await screen.findByTestId('nav-badge-live')).toHaveClass('bg-count-live');
  });

  it('draws nothing for a count of 0', () => {
    renderWithProviders(<NavBadge value={{ count: 0, kind: 'live' }} />);
    expect(screen.queryByTestId('nav-badge-live')).toBeNull();
  });
});
