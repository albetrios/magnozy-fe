import { useMemo, useState } from 'react';

import type { Contact } from '../../shared/audience-contracts.ts';

/**
 * Phone Select mode's state: on or off, and the picked contact ids (kept to
 * the rows still loaded). Leaving the mode clears the picks, and so does
 * another Instagram account (#54) — in the render it changes, no effect chain.
 */
export function usePhoneSelection(rows: readonly Contact[], accountId: string | null) {
  const [active, setActive] = useState(false);
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set());
  const [seenAccountId, setSeenAccountId] = useState(accountId);
  if (accountId !== seenAccountId) {
    setSeenAccountId(accountId);
    setActive(false);
    setPicked(new Set());
  }
  const selectedContacts = useMemo(
    () => rows.filter((contact) => picked.has(contact.id)),
    [rows, picked],
  );
  const selected = useMemo(
    () => new Set(selectedContacts.map((contact) => contact.id)),
    [selectedContacts],
  );
  const setMode = (next: boolean) => {
    setActive(next);
    if (!next) setPicked(new Set());
  };
  return {
    active,
    selected,
    selectedContacts,
    toggleMode: () => setMode(!active),
    close: () => setMode(false),
    toggle: (id: string) =>
      setPicked((current) => {
        const next = new Set(current);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    selectAll: () => setPicked(new Set(rows.map((contact) => contact.id))),
    selectNone: () => setPicked(new Set()),
  };
}
