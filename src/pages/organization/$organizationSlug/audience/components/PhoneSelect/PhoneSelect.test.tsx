import { act, fireEvent, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { Contact } from '../../shared/audience-contracts.ts';
import { PhoneSelectBar, PhoneSelectHeader } from './PhoneSelect.tsx';
import { usePhoneSelection } from './usePhoneSelection.ts';

const ROWS = [{ id: 'c_one' }, { id: 'c_two' }] as unknown as Contact[];

describe('usePhoneSelection', () => {
  it('toggles picks, selects all and clears on leaving', () => {
    const { result } = renderHook(() => usePhoneSelection(ROWS));
    act(() => result.current.toggleMode());
    act(() => result.current.toggle('c_one'));
    expect([...result.current.selected]).toEqual(['c_one']);
    act(() => result.current.selectAll());
    expect(result.current.selected.size).toBe(2);
    act(() => result.current.close());
    expect(result.current.active).toBe(false);
    expect(result.current.selected.size).toBe(0);
  });
});

describe('PhoneSelect', () => {
  it('toggles Select / Done and shows the bar with its actions', async () => {
    const { result } = renderHook(() => usePhoneSelection(ROWS));
    const onTag = vi.fn();
    const { rerender } = renderWithProviders(
      <PhoneSelectHeader label="2 people" selection={result.current} />,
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
});
