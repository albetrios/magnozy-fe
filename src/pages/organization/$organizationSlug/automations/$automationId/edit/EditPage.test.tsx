import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => vi.fn(),
  useParams: () => ({ automationId: 'new' }),
  useSearch: () => ({ start: 'dm_keyword' }),
  useBlocker: () => ({ status: 'idle', proceed: undefined, reset: undefined }),
}));

vi.mock('../../shared/hooks/useCurrentChannelAccount/index.ts', () => ({
  useCurrentChannelAccount: () => ({ current: { id: 'cha_1', handle: 'nora.studio' } }),
}));

const { EditPage } = await import('./EditPage.tsx');

describe('EditPage', () => {
  it('opens a fresh draft from the picked start', async () => {
    renderWithProviders(<EditPage />);
    expect(await screen.findByTestId('builder-step-keywords')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-step-where')).not.toBeInTheDocument();
  });
});
