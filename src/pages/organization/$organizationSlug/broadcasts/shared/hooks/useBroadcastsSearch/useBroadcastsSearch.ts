import { useRouter, useRouterState, useSearch } from '@tanstack/react-router';
import { useCallback, useMemo } from 'react';

import {
  type BroadcastsSearch,
  broadcastsSearchSchema,
  broadcastsSearchString,
} from '../../../broadcasts.search.ts';

/** The broadcasts' URL state (`status`, `q`) and a setter that replaces the history entry. */
export function useBroadcastsSearch(): {
  search: BroadcastsSearch;
  searchString: string;
  setSearch: (next: Partial<BroadcastsSearch>) => void;
} {
  const raw: Record<string, unknown> = useSearch({ strict: false });
  const search = useMemo(() => broadcastsSearchSchema.parse(raw), [raw]);
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const setSearch = useCallback(
    (next: Partial<BroadcastsSearch>) => {
      void router.navigate({
        href: `${pathname}${broadcastsSearchString({ ...search, ...next })}`,
        replace: true,
      });
    },
    [pathname, router, search],
  );
  return { search, searchString: broadcastsSearchString(search), setSearch };
}
