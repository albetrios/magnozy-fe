import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PermissionSummary } from './PermissionSummary.tsx';

describe('PermissionSummary', () => {
  it('names the business and adds the insights row when known', async () => {
    renderWithProviders(
      <PermissionSummary businessName="Nora Atelier" insightsAllowed />,
    );
    expect(await screen.findByText('Connected to Nora Atelier')).toBeInTheDocument();
    expect(screen.getByText('Follower and post numbers')).toBeInTheDocument();
  });

  it('leaves the insights row out when unknown', async () => {
    renderWithProviders(<PermissionSummary businessName={null} />);
    expect(await screen.findByText('Reply to comments')).toBeInTheDocument();
    expect(screen.queryByText('Follower and post numbers')).not.toBeInTheDocument();
  });
});
