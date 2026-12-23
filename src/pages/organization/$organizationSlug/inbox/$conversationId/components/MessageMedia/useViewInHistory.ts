import { type RouterHistory, useRouter } from '@tanstack/react-router';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

declare module '@tanstack/react-router' {
  interface HistoryState {
    /** The larger view of a picture or video this history entry shows (`useViewInHistory`). */
    mediaView?: string;
  }
}

/** The views on screen in this document, open or not: another one named by an entry is gone. */
const mountedViews = new Set<string>();

/** The entry already asked to go back, until history moves: one close is one step back. */
let leavingEntry: string | undefined;

/**
 * The view the entry shown now names. A function of its own: read inside the hook, the compiler
 * takes the path (`history.location…`, which changes under it) for a value of the render.
 */
function shownView(history: RouterHistory): string | undefined {
  return history.location.state.mediaView;
}

/** Steps back off the entry shown now, once however often it is asked. */
function leaveEntry(history: RouterHistory): void {
  const { __TSR_key: entry } = history.location.state;
  if (leavingEntry !== undefined && leavingEntry === entry) return;
  leavingEntry = entry;
  history.back();
}

/**
 * A view that is a history entry of its own, on the same address: opening it adds the entry, and
 * the browser's or the phone's Back leaves it — closing the view and nothing else, also in a chat
 * opened from a link, where the entry before is not the app's. Closing it any other way steps
 * back off the entry, so none is left between the chat and the list. A view that goes with its
 * message, and an entry whose view is gone (the page was loaded again on it), step back too.
 */
export function useViewInHistory(): {
  isOpen: boolean;
  setOpen: (next: boolean) => void;
} {
  const { history } = useRouter();
  const [id] = useState(() => crypto.randomUUID());
  const subscribe = useCallback(
    (onChange: () => void) =>
      history.subscribe(() => {
        leavingEntry = undefined;
        onChange();
      }),
    [history],
  );
  const isOpen = useSyncExternalStore(subscribe, () => shownView(history) === id);

  useEffect(() => {
    mountedViews.add(id);
    const shown = shownView(history);
    if (shown !== undefined && !mountedViews.has(shown)) leaveEntry(history);
    return () => {
      mountedViews.delete(id);
      if (shownView(history) === id) leaveEntry(history);
    };
  }, [history, id]);

  const setOpen = useCallback(
    (next: boolean) => {
      if (next === (shownView(history) === id)) return;
      if (next) history.push(history.location.href, { mediaView: id });
      else leaveEntry(history);
    },
    [history, id],
  );
  return { isOpen, setOpen };
}
