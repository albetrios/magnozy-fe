import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ConnectPage } from './ConnectPage.tsx';

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => vi.fn(),
  useSearch: () => ({}),
}));

describe('ConnectPage', () => {
  it('opens on the intro stage with its close button', async () => {
    renderWithProviders(<ConnectPage />);
    expect(await screen.findByTestId('connect-sheet')).toBeInTheDocument();
    expect(screen.getByTestId('connect-stage-intro')).toBeInTheDocument();
    expect(screen.getByTestId('connect-close')).toBeInTheDocument();
  });
});
