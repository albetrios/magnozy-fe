import { useRouter, useRouterState, useSearch } from '@tanstack/react-router';
import { useCallback, useMemo } from 'react';

import {
  type AudienceSearch,
  audienceSearchSchema,
  audienceSearchString,
} from '../../../audience.search.ts';

/**
 * The audience's URL state (`q`, `tag`, `sort`, `page`) and a setter that
 * replaces the history entry. Any change but `page` itself starts the list
 * from the top again (a cursor belongs to one filter and sort).
 */
export function useAudienceSearch(): {
  search: AudienceSearch;
  setSearch: (next: Partial<AudienceSearch>) => void;
} {
  const raw: Record<string, unknown> = useSearch({ strict: false });
  const search = useMemo(() => audienceSearchSchema.parse(raw), [raw]);
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const setSearch = useCallback(
    (next: Partial<AudienceSearch>) => {
      const merged = { ...search, page: '', ...next };
      void router.navigate({
        href: `${pathname}${audienceSearchString(merged)}`,
        replace: true,
      });
    },
    [pathname, router, search],
  );
  return { search, setSearch };
}
