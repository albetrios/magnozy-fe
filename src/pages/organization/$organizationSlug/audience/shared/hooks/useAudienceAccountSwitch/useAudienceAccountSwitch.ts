import { useEffect, useMemo, useState } from 'react';

import { useAudienceSearch } from '../useAudienceSearch/index.ts';

/** The URL filter one account's list was read with: the search, the URL tag, the page cursor. */
const NO_URL_FILTER = { q: '', tag: '', page: '' } as const;

/**
 * Another Instagram account starts unfiltered (#54). `onSwitch` runs in the render where the
 * account changes ("adjust state while rendering": no effect chain, the page stays mounted) and
 * resets the page's own state — the rules, the dialogs. The URL's `q`, `tag` and `page` cursor
 * belong to the account that was left: they are cleared after the render (a URL change is a
 * navigation), and until the URL has caught up the hook hands back the search without them, so
 * no read of the new account carries the old filter. Use this hook's `search`, not the URL's.
 * A first account (the list resolving from none) keeps the URL, so a shared link still opens
 * its filter.
 */
export function useAudienceAccountSwitch({
  accountId,
  onSwitch,
}: {
  accountId: string | null;
  onSwitch: () => void;
}) {
  const { search, setSearch } = useAudienceSearch();
  const urlFiltered = search.q !== '' || search.tag !== '' || search.page !== '';
  const [seenAccountId, setSeenAccountId] = useState(accountId);
  // From a switch until the URL no longer carries the left account's filter.
  const [clearing, setClearing] = useState(false);
  const switching = accountId !== seenAccountId;
  if (switching) {
    setSeenAccountId(accountId);
    setClearing(seenAccountId !== null && urlFiltered);
    onSwitch();
  } else if (clearing && !urlFiltered) {
    setClearing(false);
  }
  useEffect(() => {
    if (clearing) setSearch(NO_URL_FILTER);
  }, [clearing, setSearch]);
  const masked = clearing || (switching && seenAccountId !== null);
  const shown = useMemo(
    () => (masked ? { ...search, ...NO_URL_FILTER } : search),
    [masked, search],
  );
  return { search: shown, setSearch };
}
