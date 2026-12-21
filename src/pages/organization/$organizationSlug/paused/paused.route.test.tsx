import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

// The person may manage the subscription: only the prop can hide "Open billing" here.
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => true }));

import { PAUSED_TEST_IDS } from './paused.constants.ts';
import { Component } from './paused.route.tsx';

describe('paused route Component', () => {
  // #77: the organization shell's error screen renders this route's page with
  // `canBill={false}` — the route must hand the prop through, not drop it.
  it('forwards canBill to the page, so false hides "Open billing"', async () => {
    renderWithProviders(<Component canBill={false} />);
    await screen.findByTestId(PAUSED_TEST_IDS.page);
    expect(screen.queryByTestId(PAUSED_TEST_IDS.openBilling)).not.toBeInTheDocument();
  });

  it('keeps "Open billing" for the route itself, which passes no prop', async () => {
    renderWithProviders(<Component />);
    expect(await screen.findByTestId(PAUSED_TEST_IDS.openBilling)).toBeInTheDocument();
  });
});
