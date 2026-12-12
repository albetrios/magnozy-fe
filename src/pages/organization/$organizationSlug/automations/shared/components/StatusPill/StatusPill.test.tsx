import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { StatusPill } from './StatusPill.tsx';

describe('StatusPill', () => {
  it.each(['live', 'paused', 'draft', 'stopped'] as const)(
    'labels %s',
    async (status) => {
      renderWithProviders(<StatusPill status={status} />);
      // The test router mounts its route a tick late — wait for the pill.
      await waitFor(() =>
        expect(document.querySelector(`[data-status="${status}"]`)).toBeInTheDocument(),
      );
    },
  );

  it('carries the status in words', async () => {
    renderWithProviders(<StatusPill status="live" />);
    expect(await screen.findByText(/live/i)).toBeInTheDocument();
  });
});
