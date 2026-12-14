import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { useAudienceSearch } from './useAudienceSearch.ts';

function Probe() {
  const { search, setSearch } = useAudienceSearch();
  return (
    <button type="button" data-testid="probe" onClick={() => setSearch({ tag: 'vip' })}>
      {`${search.q}|${search.tag}|${search.sort}|${search.page}`}
    </button>
  );
}

describe('useAudienceSearch', () => {
  it('reads defaults from an empty URL', async () => {
    renderWithProviders(<Probe />);
    expect(await screen.findByTestId('probe')).toHaveTextContent('||recent|');
  });

  it('drops the page cursor when a filter changes', async () => {
    const { router } = renderWithProviders(<Probe />, {
      initialEntries: ['/?q=ana&sort=username&page=c1'],
    });
    expect(await screen.findByTestId('probe')).toHaveTextContent('ana||username|c1');
    await act(async () => {
      fireEvent.click(screen.getByTestId('probe'));
    });
    expect(router.state.location.search).toMatchObject({ q: 'ana', tag: 'vip' });
    expect(router.state.location.search).not.toHaveProperty('page');
  });
});
