import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Confetti } from './Confetti.tsx';

afterEach(() => {
  vi.useRealTimers();
  document.documentElement.removeAttribute('data-reduce-motion');
});

describe('Confetti (launch §3.5)', () => {
  it('renders nothing while hidden', () => {
    render(<Confetti show={false} />);
    expect(screen.queryByTestId('confetti')).toBeNull();
  });

  it('falls for 2000ms, then reports done', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<Confetti show onDone={onDone} />);
    expect(screen.getByTestId('confetti')).toHaveAttribute('data-variant', 'fall');
    act(() => vi.advanceTimersByTime(1999));
    expect(onDone).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('is a still 🎉 for 1400ms under reduced motion', () => {
    vi.useFakeTimers();
    document.documentElement.setAttribute('data-reduce-motion', '');
    const onDone = vi.fn();
    render(<Confetti show onDone={onDone} />);
    expect(screen.getByTestId('confetti')).toHaveAttribute('data-variant', 'still');
    act(() => vi.advanceTimersByTime(1400));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('is hidden from assistive tech', () => {
    render(<Confetti show />);
    expect(screen.getByTestId('confetti')).toHaveAttribute('aria-hidden', 'true');
  });
});
