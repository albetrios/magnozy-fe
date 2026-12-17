import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SCROLL_SETTLE_MS, useIsScrolling } from './useIsScrolling.ts';

function Probe() {
  return <p data-testid="probe">{useIsScrolling() ? 'scrolling' : 'still'}</p>;
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('useIsScrolling', () => {
  it('is true while any scroller moves, then settles', () => {
    render(
      <div data-testid="inner">
        <Probe />
      </div>,
    );
    expect(screen.getByTestId('probe')).toHaveTextContent('still');
    act(() => {
      screen.getByTestId('inner').dispatchEvent(new Event('scroll'));
    });
    expect(screen.getByTestId('probe')).toHaveTextContent('scrolling');
    act(() => {
      vi.advanceTimersByTime(SCROLL_SETTLE_MS + 1);
    });
    expect(screen.getByTestId('probe')).toHaveTextContent('still');
  });
});
