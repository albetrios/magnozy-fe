import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { LiveStats } from './LiveStats.tsx';

describe('LiveStats', () => {
  it('shows the live count and the runs, compact, hidden from screen readers', async () => {
    renderWithProviders(<LiveStats liveCount={3} runsStarted={4900} />);
    const stats = await screen.findByTestId('header-live-stats');
    expect(stats).toHaveAttribute('aria-hidden', 'true');
    expect(stats).toHaveTextContent('3 live');
    expect(stats).toHaveTextContent('4.9K runs');
  });
});
