import { act, fireEvent, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { Contact } from '../../shared/audience-contracts.ts';
import { PhoneSelectBar, PhoneSelectHeader } from './PhoneSelect.tsx';
import { usePhoneSelection } from './usePhoneSelection.ts';

const ROWS = [{ id: 'c_one' }, { id: 'c_two' }] as unknown as Contact[];

describe('usePhoneSelection', () => {
  it('toggles picks, selects all and clears on leaving', () => {
    const { result } = renderHook(() => usePhoneSelection(ROWS, 'cha_1'));
    act(() => result.current.toggleMode());
    act(() => result.current.toggle('c_one'));
    expect([...result.current.selected]).toEqual(['c_one']);
    act(() => result.current.selectAll());
    expect(result.current.selected.size).toBe(2);
    act(() => result.current.close());
    expect(result.current.active).toBe(false);
    expect(result.current.selected.size).toBe(0);
  });

  it('leaves the mode and drops the picks when another account is picked (#54)', () => {
    const { result, rerender } = renderHook(
      ({ accountId }: { accountId: string }) => usePhoneSelection(ROWS, accountId),
      { initialProps: { accountId: 'cha_1' } },
    );
    act(() => result.current.toggleMode());
    act(() => result.current.toggle('c_one'));
    rerender({ accountId: 'cha_1' });
    expect(result.current.selected.size).toBe(1);

    rerender({ accountId: 'cha_2' });
    expect(result.current.active).toBe(false);
    expect(result.current.selected.size).toBe(0);
  });
});

describe('PhoneSelect', () => {
  it('toggles Select / Done and shows the bar with its actions', async () => {
    const { result } = renderHook(() => usePhoneSelection(ROWS, 'cha_1'));
    const onTag = vi.fn();
    const { rerender } = renderWithProviders(
      <PhoneSelectHeader label="2 people" selection={result.current} selectable />,
    );
    fireEvent.click(await screen.findByTestId('audience-select-toggle'));
    expect(result.current.active).toBe(true);
    act(() => result.current.toggle('c_two'));
    rerender(
      <PhoneSelectBar
        selection={result.current}
        total={2}
        canTag
        canDelete
        canExport
        onTag={onTag}
        onExport={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    const bar = await screen.findByTestId('audience-select-bar');
    expect(bar).toHaveTextContent('1 selected');
    expect(bar).toHaveAttribute('data-hide-dock');
    fireEvent.click(screen.getByRole('button', { name: /Tag/ }));
    expect(onTag).toHaveBeenCalledWith([ROWS[1]]);
  });

  it('hides Export for a member who may not export (#53)', async () => {
    const { result } = renderHook(() => usePhoneSelection(ROWS, 'cha_1'));
    act(() => result.current.toggleMode());
    renderWithProviders(
      <PhoneSelectBar
        selection={result.current}
        total={2}
        canTag
        canDelete
        canExport={false}
        onTag={vi.fn()}
        onExport={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    const bar = await screen.findByTestId('audience-select-bar');
    expect(bar).toHaveTextContent('Tag');
    expect(screen.queryByRole('button', { name: /Export/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Delete/ })).toBeInTheDocument();
  });

  it('shows no Select toggle to a member with no bar action (a Viewer)', async () => {
    const { result } = renderHook(() => usePhoneSelection(ROWS, 'cha_1'));
    renderWithProviders(
      <PhoneSelectHeader
        label="2 people"
        selection={result.current}
        selectable={false}
      />,
    );
    expect(await screen.findByText('2 people')).toBeInTheDocument();
    expect(screen.queryByTestId('audience-select-toggle')).not.toBeInTheDocument();
  });
});
