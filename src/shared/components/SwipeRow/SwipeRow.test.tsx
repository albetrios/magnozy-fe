import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SwipeRow } from './SwipeRow.tsx';

afterEach(() => vi.useRealTimers());

function renderRow(onLongPress = vi.fn()) {
  render(
    <SwipeRow
      data-testid="row"
      actions={<button type="button">Delete</button>}
      onLongPress={onLongPress}
    >
      <span>Welcome DM</span>
    </SwipeRow>,
  );
  const content = screen.getByText('Welcome DM').parentElement as HTMLElement;
  return { row: screen.getByTestId('row'), content, onLongPress };
}

describe('SwipeRow (launch §3.5)', () => {
  it('keeps its actions as real buttons', () => {
    renderRow();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('opens when swiped past the snap point', () => {
    const { row, content } = renderRow();
    fireEvent.pointerDown(content, {
      button: 0,
      clientX: 300,
      clientY: 10,
      pointerId: 1,
    });
    fireEvent.pointerMove(content, { clientX: 180, clientY: 10, pointerId: 1 });
    fireEvent.pointerUp(content, { pointerId: 1 });
    expect(row).toHaveAttribute('data-state', 'open');
  });

  it('stays closed on a short swipe', () => {
    const { row, content } = renderRow();
    fireEvent.pointerDown(content, {
      button: 0,
      clientX: 300,
      clientY: 10,
      pointerId: 1,
    });
    fireEvent.pointerMove(content, { clientX: 260, clientY: 10, pointerId: 1 });
    fireEvent.pointerUp(content, { pointerId: 1 });
    expect(row).toHaveAttribute('data-state', 'closed');
  });

  it('calls onLongPress after 480ms of holding still', () => {
    vi.useFakeTimers();
    const { content, onLongPress } = renderRow();
    fireEvent.pointerDown(content, {
      button: 0,
      clientX: 300,
      clientY: 10,
      pointerId: 1,
    });
    act(() => vi.advanceTimersByTime(480));
    expect(onLongPress).toHaveBeenCalledTimes(1);
  });
});
