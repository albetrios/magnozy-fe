import { useRouter, useRouterState, useSearch } from '@tanstack/react-router';
import { useCallback, useMemo } from 'react';

import {
  type InboxSearch,
  inboxSearchSchema,
  inboxSearchString,
} from '../../../inbox.search.ts';

/**
 * The inbox's URL state (`filter`, `q`) and a setter that replaces the
 * history entry, so typing a search does not stack one entry per key.
 */
export function useInboxSearch(): {
  search: InboxSearch;
  setSearch: (next: Partial<InboxSearch>) => void;
} {
  const raw: Record<string, unknown> = useSearch({ strict: false });
  const search = useMemo(() => inboxSearchSchema.parse(raw), [raw]);
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const setSearch = useCallback(
    (next: Partial<InboxSearch>) => {
      const merged = { ...search, ...next };
      void router.navigate({
        href: `${pathname}${inboxSearchString(merged)}`,
        replace: true,
      });
    },
    [pathname, router, search],
  );
  return { search, setSearch };
}
