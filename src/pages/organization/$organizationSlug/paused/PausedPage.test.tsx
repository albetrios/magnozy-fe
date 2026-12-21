import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const canBill = vi.hoisted(() => ({ value: false }));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => canBill.value }));
const notifyInfo = vi.hoisted(() => vi.fn());
vi.mock('@/shared/notify/index.ts', () => ({ notify: { info: notifyInfo } }));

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

  // #77: the organization shell draws this page for a switch the server refused, while the
  // permissions loaded are still the previous team's — they must not offer this team's billing.
  it('never shows "Open billing" with canBill off, whatever the permissions say', async () => {
    canBill.value = true;
    renderWithProviders(<PausedPage canBill={false} />);
    await screen.findByTestId('suspended-page');
    expect(screen.queryByTestId('paused-open-billing')).not.toBeInTheDocument();
    expect(screen.getByTestId('suspended-switch-organization')).toBeInTheDocument();
  });

  it('keeps "Contact support" with no support address and says so in a toast (D46)', async () => {
    const user = userEvent.setup();
    renderWithProviders(<PausedPage />);
    const support = await screen.findByTestId('paused-contact-support');
    expect(support.tagName).toBe('BUTTON');
    expect(support).toHaveTextContent('Contact support');
    await user.click(support);
    expect(notifyInfo).toHaveBeenCalledWith(
      expect.stringContaining('set up for this app'),
    );
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<PausedPage />);
    await screen.findByTestId('suspended-page');
    expect(await axe(container)).toHaveNoViolations();
  });
});
