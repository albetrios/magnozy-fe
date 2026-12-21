import { useEffect, useRef, useState } from 'react';

import { useAudienceSearch } from '../useAudienceSearch/index.ts';

/**
 * Another Instagram account starts unfiltered (#54). `onSwitch` runs in the render where the
 * account changes ("adjust state while rendering": no effect chain, the page stays mounted) and
 * resets the page's own state — the rules, the picks, the dialogs. The URL's `q`, `tag` and
 * `page` cursor belong to the account that was left, so they are cleared too: after the render,
 * because a URL change is a navigation. A first account (the list resolving from none) keeps
 * the URL, so a shared link still opens its filter.
 */
export function useAudienceAccountSwitch({
  accountId,
  onSwitch,
}: {
  accountId: string | null;
  onSwitch: () => void;
}) {
  const { setSearch } = useAudienceSearch();
  const [seenAccountId, setSeenAccountId] = useState(accountId);
  if (accountId !== seenAccountId) {
    setSeenAccountId(accountId);
    onSwitch();
  }
  const leftAccountId = useRef(accountId);
  useEffect(() => {
    const previous = leftAccountId.current;
    leftAccountId.current = accountId;
    if (previous !== null && previous !== accountId)
      setSearch({ q: '', tag: '', page: '' });
  }, [accountId, setSearch]);
}
