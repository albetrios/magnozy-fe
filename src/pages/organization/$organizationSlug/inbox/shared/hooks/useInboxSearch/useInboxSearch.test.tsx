import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { useInboxSearch } from './useInboxSearch.ts';

function Probe() {
  const { search, setSearch } = useInboxSearch();
  return (
    <button
      type="button"
      data-testid="probe"
      onClick={() => setSearch({ filter: 'mine' })}
    >
      {`${search.filter}|${search.q}`}
    </button>
  );
}

describe('useInboxSearch', () => {
  it('reads defaults from an empty URL', async () => {
    renderWithProviders(<Probe />);
    expect(await screen.findByTestId('probe')).toHaveTextContent('all|');
  });

  it('reads filter and q from the URL and writes a new filter', async () => {
    const { router } = renderWithProviders(<Probe />, {
      initialEntries: ['/?filter=unread&q=sun'],
    });
    expect(await screen.findByTestId('probe')).toHaveTextContent('unread|sun');
    await act(async () => {
      fireEvent.click(screen.getByTestId('probe'));
    });
    expect(router.state.location.search).toMatchObject({ filter: 'mine', q: 'sun' });
  });
});
