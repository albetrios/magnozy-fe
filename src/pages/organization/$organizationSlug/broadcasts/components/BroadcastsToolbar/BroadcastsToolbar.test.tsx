import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BroadcastsToolbar } from './BroadcastsToolbar.tsx';

describe('BroadcastsToolbar', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('puts the search in the URL once typing settles', () => {
    const onChange = vi.fn();
    render(
      <BroadcastsToolbar
        search={{ status: 'all', q: '', recipientFilter: 'all' }}
        onChange={onChange}
        count={3}
        canWrite
        onCreate={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByTestId('broadcasts-search'), {
      target: { value: ' spring ' },
    });
    expect(onChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(300));
    expect(onChange).toHaveBeenCalledWith({ q: 'spring' });
  });

  it('hides New broadcast from viewers', () => {
    render(
      <BroadcastsToolbar
        search={{ status: 'all', q: '', recipientFilter: 'all' }}
        onChange={vi.fn()}
        count={null}
        canWrite={false}
        onCreate={vi.fn()}
      />,
    );
    expect(screen.queryByTestId('broadcasts-create')).not.toBeInTheDocument();
  });
});
