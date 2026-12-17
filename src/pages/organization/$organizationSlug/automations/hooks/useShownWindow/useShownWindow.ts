import { useState } from 'react';

import { LIST_PAGE_SIZE } from '@/shared/api/fetch-list-page.ts';
import type { LoadMorePaging } from '@/shared/hooks/useLoadMoreSentinel/index.ts';

/** What {@link useShownWindow} gives: how many rows to draw and the paging for `LoadMoreRow`. */
export interface ShownWindow {
  /** Rows to draw — 20, then 20 more per load. */
  count: number;
  /** Feeds `LoadMoreRow`: more while rows are hidden; a load reveals the next 20. */
  paging: LoadMorePaging;
}

/**
 * Twenty rows at a time over a list the page already holds (fix-design-ditto D9): the
 * automations list keeps every row for its exact status counts, so "the next 20" reveals
 * rows instead of fetching them. A new `resetKey` (a filter, search or sort change) starts
 * again from the first 20.
 */
export function useShownWindow(total: number, resetKey: string): ShownWindow {
  const [state, setState] = useState({ key: resetKey, count: LIST_PAGE_SIZE });
  const count = state.key === resetKey ? state.count : LIST_PAGE_SIZE;
  return {
    count,
    paging: {
      hasNextPage: count < total,
      isFetchingNextPage: false,
      fetchNextPage: () => setState({ key: resetKey, count: count + LIST_PAGE_SIZE }),
    },
  };
}
