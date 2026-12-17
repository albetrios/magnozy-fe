import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LoadMoreRow } from './LoadMoreRow.tsx';

const paging = (over: Partial<Parameters<typeof LoadMoreRow>[0]['paging']> = {}) => ({
  hasNextPage: true,
  isFetchingNextPage: false,
  fetchNextPage: vi.fn(),
  ...over,
});

describe('LoadMoreRow', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('renders nothing when the list has no more pages', () => {
    const { container } = render(
      <LoadMoreRow paging={paging({ hasNextPage: false })} label="Load more" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('offers a button where the scroll cannot be watched', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const next = paging();
    render(<LoadMoreRow paging={next} label="Load more" testId="more" />);
    await userEvent.click(screen.getByTestId('more'));
    expect(next.fetchNextPage).toHaveBeenCalledTimes(1);
  });

  it('loads the next page on its own as the row scrolls into view', () => {
    let notify: (entries: { isIntersecting: boolean }[]) => void = () => {};
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: typeof notify) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const next = paging();
    render(<LoadMoreRow paging={next} label="Load more" testId="more" />);
    expect(screen.queryByTestId('more')).not.toBeInTheDocument();
    act(() => notify([{ isIntersecting: true }]));
    expect(next.fetchNextPage).toHaveBeenCalledTimes(1);
  });

  it('falls back to the button after a failed load', () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    render(
      <LoadMoreRow paging={paging({ isError: true })} label="Load more" testId="more" />,
    );
    expect(screen.getByTestId('more')).toBeInTheDocument();
  });
});
