import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const canBill = vi.hoisted(() => ({ value: false }));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => canBill.value }));

import { PausedPage } from './PausedPage.tsx';

describe('PausedPage', () => {
  afterEach(() => {
    canBill.value = false;
  });

  it('draws the paused mood on the status layout', async () => {
    renderWithProviders(<PausedPage />);
    const page = await screen.findByTestId('suspended-page');
    expect(page).toHaveAttribute('data-slot', 'status-layout');
    expect(screen.getByTestId('status-paused')).toHaveAttribute('data-mood', 'paused');
    expect(
      screen.getByRole('heading', { level: 1, name: 'This workspace is paused' }),
    ).toBeInTheDocument();
  });

  it('offers the workspace list as its way out', async () => {
    renderWithProviders(<PausedPage />);
    const action = await screen.findByTestId('suspended-switch-organization');
    expect(action.tagName).toBe('A');
    expect(action).toHaveAttribute('href', '/workspaces');
    expect(action).toHaveTextContent('Switch workspace');
  });

  it('shows "Open billing" only to someone who manages the subscription (D47)', async () => {
    const { unmount } = renderWithProviders(<PausedPage />);
    await screen.findByTestId('suspended-page');
    expect(screen.queryByTestId('paused-open-billing')).not.toBeInTheDocument();
    unmount();

    canBill.value = true;
    renderWithProviders(<PausedPage />);
    const billing = await screen.findByTestId('paused-open-billing');
    expect(billing.getAttribute('href')).toContain('#settings/organization/billing');
  });

  it('draws no "Contact support" until a support address is configured (D46)', async () => {
    renderWithProviders(<PausedPage />);
    await screen.findByTestId('suspended-page');
    expect(screen.queryByTestId('paused-contact-support')).not.toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<PausedPage />);
    await screen.findByTestId('suspended-page');
    expect(await axe(container)).toHaveNoViolations();
  });
});
