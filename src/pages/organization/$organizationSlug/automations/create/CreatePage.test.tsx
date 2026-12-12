import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const navigate = vi.hoisted(() => vi.fn());

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => navigate,
}));

vi.mock('../shared/hooks/useCurrentChannelAccount/index.ts', () => ({
  useCurrentChannelAccount: () => ({ current: null }),
}));

const { CreatePage } = await import('./CreatePage.tsx');

describe('CreatePage', () => {
  it('opens the builder on a fresh draft of the picked start', async () => {
    renderWithProviders(<CreatePage />);
    fireEvent.click(await screen.findByTestId('new-automation-row-comment'));
    expect(navigate).toHaveBeenCalledWith({
      href: '/organization//automations/new/edit?start=comment',
    });
  });
});
