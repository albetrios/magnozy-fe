import { useEffect, useRef, useState } from 'react';

/** What a list's search box needs: the search in force, where to send a new one, and how long typing settles. */
export interface SearchDraftOptions {
  /** The search in force (the URL's): trimmed, `''` for none. */
  value: string;
  /** Called with the trimmed text once typing settles; never with the search already asked for. */
  onSearch: (value: string) => void;
  /** Quiet time before `onSearch`; `0` calls it on every keystroke. */
  settleMs: number;
}

/**
 * The text of a search box whose search lives in the URL.
 *
 * @remarks
 * The box holds exactly what was typed. The URL holds it trimmed and arrives late, so its own answer
 * to a search this box sent is never written back over the text: that ate the space of a two-word
 * name (#26) and could drop letters typed since. A change from anywhere else (Show all, Back) is
 * adopted, and a search still settling is dropped with it.
 */
export function useSearchDraft({ value, onSearch, settleMs }: SearchDraftOptions): {
  draft: string;
  type: (text: string) => void;
} {
  const [draft, setDraft] = useState(value);
  const [seen, setSeen] = useState(value);
  /** Searches sent and not yet seen in `value`, oldest first. */
  const [sent, setSent] = useState<readonly string[]>([]);
  const [adoptions, setAdoptions] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  if (value !== seen) {
    setSeen(value);
    // The latest of a repeated text: the URL skips values, and an older entry left behind would
    // later pass a change from elsewhere for this box's own.
    const echo = sent.lastIndexOf(value);
    setSent(echo === -1 ? [] : sent.slice(echo + 1));
    if (echo === -1 && draft.trim() !== value) {
      setDraft(value);
      setAdoptions(adoptions + 1);
    }
  }

  // Dropped when the box adopts another search, and when it goes away.
  useEffect(() => () => clearTimeout(timer.current), [adoptions]);

  const search = (text: string) => {
    const next = text.trim();
    if (next === (sent.at(-1) ?? value)) return;
    setSent((before) => [...before, next]);
    onSearch(next);
  };
  const latestSearch = useRef(search);
  useEffect(() => {
    latestSearch.current = search;
  });

  const type = (text: string) => {
    setDraft(text);
    clearTimeout(timer.current);
    if (settleMs === 0) search(text);
    else timer.current = setTimeout(() => latestSearch.current(text), settleMs);
  };

  return { draft, type };
}
