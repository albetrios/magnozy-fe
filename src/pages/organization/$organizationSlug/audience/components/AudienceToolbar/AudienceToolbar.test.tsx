import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AudienceToolbar } from './AudienceToolbar.tsx';

const SEARCH = { q: '', tag: '', sort: 'recent', page: '' } as const;

function renderToolbar(overrides: Partial<Parameters<typeof AudienceToolbar>[0]> = {}) {
  const props = {
    search: SEARCH,
    onChange: vi.fn(),
    tags: [],
    filter: null,
    columns: null,
    onExport: vi.fn(),
    exporting: false,
    onManageTags: vi.fn(),
    onCreateProperty: vi.fn(),
    canWrite: true,
    ...overrides,
  };
  renderWithProviders(<AudienceToolbar {...props} />);
  return props;
}

describe('AudienceToolbar', () => {
  it('settles a search into the URL', async () => {
    const props = renderToolbar();
    fireEvent.change(await screen.findByTestId('audience-search'), {
      target: { value: 'sunny' },
    });
    await waitFor(() => expect(props.onChange).toHaveBeenCalledWith({ q: 'sunny' }));
  });

  it('exports everyone shown', async () => {
    const props = renderToolbar();
    fireEvent.click(await screen.findByTestId('audience-export'));
    expect(props.onExport).toHaveBeenCalled();
  });

  it('sends Export in the ⋯ menu to the same handler as the tile (#53)', async () => {
    const user = userEvent.setup();
    const props = renderToolbar();
    await user.click(await screen.findByTestId('audience-more'));
    await user.click(await screen.findByRole('menuitem', { name: /export/i }));
    expect(props.onExport).toHaveBeenCalledTimes(1);
  });

  it('clears the tag filter', async () => {
    const props = renderToolbar({ search: { ...SEARCH, tag: 'vip' } });
    fireEvent.click(await screen.findByTestId('audience-tag-clear'));
    expect(props.onChange).toHaveBeenCalledWith({ tag: '' });
  });
});
