import { useRef } from 'react';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import {
  type LoadMorePaging,
  useLoadMoreSentinel,
} from '@/shared/hooks/useLoadMoreSentinel/index.ts';

/** Props for {@link LoadMoreRow}. */
export interface LoadMoreRowProps {
  /** The list's paging (a `useCursorList` result fits); `isError` turns on the button. */
  paging: LoadMorePaging & { isError?: boolean };
  /** "Load more" — the button's text and the spinner's name. */
  label: string;
  /** The button's test id. */
  testId?: string;
  className?: string;
}

/** Whether the browser can tell when the row scrolls into view (not in jsdom). */
const canObserve = () => typeof IntersectionObserver !== 'undefined';

/**
 * The end of every list (fix-design-ditto D5): the next 20 load on their own as this row
 * scrolls into view, with a small spinner while they load. After a failed load — or where
 * the browser cannot watch the scroll — a "Load more" button takes over. Nothing when the
 * list has no more pages.
 */
export function LoadMoreRow({ paging, label, testId, className }: LoadMoreRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const failed = paging.isError === true && !paging.isFetchingNextPage;
  const auto = canObserve() && !failed;
  useLoadMoreSentinel(ref, auto ? paging : { ...paging, hasNextPage: false });
  if (!paging.hasNextPage) return null;
  return (
    <div
      ref={ref}
      data-slot="load-more"
      className={cn('flex min-h-10 items-center justify-center py-2', className)}
    >
      {auto ? (
        <Spinner
          aria-label={label}
          className={paging.isFetchingNextPage ? undefined : 'invisible'}
        />
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="rounded-md"
          isLoading={paging.isFetchingNextPage}
          onClick={() => paging.fetchNextPage?.()}
          data-testid={testId}
        >
          {label}
        </Button>
      )}
    </div>
  );
}
