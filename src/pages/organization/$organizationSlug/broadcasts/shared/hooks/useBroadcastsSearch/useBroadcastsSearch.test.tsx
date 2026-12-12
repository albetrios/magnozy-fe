import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { useBroadcastsSearch } from './useBroadcastsSearch.ts';

function Probe() {
  const { search, searchString, setSearch } = useBroadcastsSearch();
  return (
    <button
      type="button"
      data-testid="probe"
      onClick={() => setSearch({ status: 'sent' })}
    >
      {`${search.status}|${search.q}|${searchString}`}
    </button>
  );
}

describe('useBroadcastsSearch', () => {
  it('reads defaults from an empty URL', async () => {
    renderWithProviders(<Probe />);
    expect(await screen.findByTestId('probe')).toHaveTextContent('all||');
  });

  it('keeps q when the status changes', async () => {
    const { router } = renderWithProviders(<Probe />, { initialEntries: ['/?q=drop'] });
    expect(await screen.findByTestId('probe')).toHaveTextContent('all|drop|?q=drop');
    await act(async () => {
      fireEvent.click(screen.getByTestId('probe'));
    });
    expect(router.state.location.search).toMatchObject({ q: 'drop', status: 'sent' });
  });
});
