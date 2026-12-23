import { QueryClient } from '@tanstack/react-query';
import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { queryClient as appQueryClient } from '@/core/http/queryClient.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const navigate = vi.fn();
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => navigate,
  useParams: () => ({ automationId: 'aut_gone' }),
  useSearch: () => ({}),
  useBlocker: () => ({ status: 'idle', proceed: undefined, reset: undefined }),
}));
vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: { id: 'cha_1', handle: 'nora.studio' } }),
  useChannelAccount: () => null,
}));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => true }));

const { getAutomation } = vi.hoisted(() => ({ getAutomation: vi.fn() }));
vi.mock('./edit.api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getAutomation,
}));

const { EditPage } = await import('./EditPage.tsx');

/** magnozy-be's answer for an automation that was deleted or is in another team. */
const notFound = () =>
  new HttpError('Automation not found', 404, '/app/automations/aut_gone', 'GET', {
    error: { reason: 'not_found' },
  });

/** A fresh client with the app's own retry rule, so the test proves a 404 is never asked again. */
function clientWithTheAppRetryRule() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: appQueryClient.getDefaultOptions().queries?.retry },
    },
  });
}

describe('EditPage on an automation that is gone (#16)', () => {
  beforeEach(() => {
    navigate.mockReset();
    getAutomation.mockReset();
    useOrganizationStore.setState({ organizationSlug: 'acme' });
  });

  it('says it was deleted or is not in this team, with only the way back', async () => {
    getAutomation.mockRejectedValue(notFound());
    renderWithProviders(<EditPage />, { queryClient: clientWithTheAppRetryRule() });

    const missing = await screen.findByTestId('builder-missing');
    expect(missing).toHaveTextContent(
      'This automation was deleted or is not in this team.',
    );
    expect(screen.getByRole('alert')).toContainElement(missing);
    expect(screen.queryByTestId('retry-button')).not.toBeInTheDocument();
    expect(screen.queryByText("Couldn't load this automation.")).not.toBeInTheDocument();

    const back = screen.getByTestId('builder-missing-back');
    expect(back).toHaveTextContent('Back to automations');
    // The arrow is decoration, and points back in a right-to-left language too.
    const arrow = back.querySelector('svg');
    expect(arrow).toHaveAttribute('aria-hidden', 'true');
    expect(arrow).toHaveClass('rtl:-scale-x-100');
    fireEvent.click(back);
    expect(navigate).toHaveBeenCalledWith({ href: '/organization/acme/automations' });
  });

  it('asks for a missing automation once: a 404 is never retried', async () => {
    getAutomation.mockRejectedValue(notFound());
    renderWithProviders(<EditPage />, { queryClient: clientWithTheAppRetryRule() });

    await screen.findByTestId('builder-missing');
    expect(getAutomation).toHaveBeenCalledTimes(1);
  });

  it.each([
    { failure: 'a 500', status: 500 },
    { failure: 'no connection', status: 0 },
  ])('keeps "Try again" for a failure that may pass ($failure)', async ({ status }) => {
    getAutomation.mockRejectedValue(
      new HttpError('Request failed', status, '/app/automations/aut_gone', 'GET'),
    );
    renderWithProviders(<EditPage />);

    expect(await screen.findByText("Couldn't load this automation.")).toBeInTheDocument();
    expect(screen.getByTestId('retry-button')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-missing')).not.toBeInTheDocument();
  });
});
