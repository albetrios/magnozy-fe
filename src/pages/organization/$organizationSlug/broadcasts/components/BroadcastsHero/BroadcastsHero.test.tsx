import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BroadcastsHero } from './BroadcastsHero.tsx';

describe('BroadcastsHero', () => {
  it('shows the viewer banner to viewers only', async () => {
    const { unmount } = renderWithProviders(
      <BroadcastsHero onTheWay={2} reached={40} handle="@sunny" canWrite={false} />,
    );
    expect(await screen.findByTestId('broadcasts-viewer')).toBeInTheDocument();
    unmount();
    renderWithProviders(
      <BroadcastsHero onTheWay={0} reached={0} handle={null} canWrite />,
    );
    expect(await screen.findByTestId('broadcasts-hero')).toBeInTheDocument();
    expect(screen.queryByTestId('broadcasts-viewer')).not.toBeInTheDocument();
  });
});
