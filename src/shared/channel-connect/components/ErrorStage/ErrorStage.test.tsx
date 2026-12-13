import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ErrorStage } from './ErrorStage.tsx';

describe('ErrorStage', () => {
  it('offers another account when the only one is taken', async () => {
    renderWithProviders(
      <ErrorStage kind="oneelse" handle="@nora" onRetry={vi.fn()} onBack={vi.fn()} />,
    );
    expect(await screen.findByTestId('connect-retry')).toHaveTextContent(
      'Try another account',
    );
    expect(screen.getByRole('alert')).toHaveTextContent('@nora');
  });

  it('names the missing permission', async () => {
    renderWithProviders(
      <ErrorStage
        kind="perm"
        missing={['instagram_business_manage_comments']}
        onRetry={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    expect(await screen.findByRole('heading', { level: 2 })).toHaveTextContent(
      'needs these to work: Reply to comments',
    );
  });
});
