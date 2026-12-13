import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { DoneStage } from './DoneStage.tsx';

describe('DoneStage', () => {
  it('names the one account added', async () => {
    renderWithProviders(
      <DoneStage
        picked={[
          {
            providerAccountId: '1',
            result: 'connected',
            channelAccountId: 'cha_1',
            handle: 'nora',
          },
        ]}
        reconnected={null}
        later={[]}
        onOpen={vi.fn()}
        onAnother={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(
      await screen.findByRole('heading', { name: 'Connected @nora' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('connect-done-open')).toHaveTextContent(
      'Build its first automation',
    );
  });

  it('lists the accounts a reconnect brought back', async () => {
    renderWithProviders(
      <DoneStage
        picked={[]}
        reconnected={2}
        reconnectedHandles={['@nora.atelier', '@nora.studio']}
        businessName="Nora Atelier"
        later={[]}
        onOpen={vi.fn()}
        onAnother={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(
      await screen.findByRole('heading', { name: 'Reconnected Nora Atelier' }),
    ).toBeInTheDocument();
    expect(screen.getByText('@nora.studio')).toBeInTheDocument();
    expect(screen.getByTestId('connect-done-open')).toHaveTextContent(
      'Start with @nora.atelier',
    );
    expect(screen.queryByTestId('connect-done-another')).not.toBeInTheDocument();
  });
});
