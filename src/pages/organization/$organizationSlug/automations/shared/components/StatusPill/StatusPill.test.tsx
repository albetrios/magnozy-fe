import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { StatusPill } from './StatusPill.tsx';

describe('StatusPill', () => {
  it.each([
    'live',
    'paused',
    'draft',
    'stopped',
    'accountPaused',
    'datesEnded',
    'notStarted',
  ] as const)('labels %s', async (status) => {
    renderWithProviders(<StatusPill status={status} />);
    // The test router mounts its route a tick late — wait for the pill.
    await waitFor(() =>
      expect(document.querySelector(`[data-status="${status}"]`)).toBeInTheDocument(),
    );
  });

  it('carries the status in words', async () => {
    renderWithProviders(<StatusPill status="live" />);
    expect(await screen.findByText(/live/i)).toBeInTheDocument();
  });

  it('says why a live automation does not answer (AU-L2, AU-S1)', async () => {
    renderWithProviders(
      <>
        <StatusPill status="accountPaused" />
        <StatusPill status="datesEnded" />
        <StatusPill status="notStarted" />
      </>,
    );
    expect(await screen.findByText('Account paused')).toBeInTheDocument();
    expect(screen.getByText('Dates ended')).toBeInTheDocument();
    expect(screen.getByText('Not started')).toBeInTheDocument();
    expect(screen.queryByText('Live')).not.toBeInTheDocument();
  });
});
