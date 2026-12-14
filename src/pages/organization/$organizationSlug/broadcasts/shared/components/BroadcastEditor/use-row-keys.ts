import { useState } from 'react';

const newRowKey = () => crypto.randomUUID();

/**
 * Stable React keys for an ordered list whose rows carry no id (the editor's
 * messages and their link buttons). A key follows its row through
 * {@link RowKeys.removeAt}, so a row's own state never slides onto its
 * neighbour; a list that grows or shrinks any other way gets fresh keys for
 * the new rows and drops the tail.
 */
export interface RowKeys {
  keys: readonly string[];
  /** Drop the key of the row being removed — call it with the removal. */
  removeAt: (index: number) => void;
}

export function useRowKeys(count: number): RowKeys {
  const [keys, setKeys] = useState<readonly string[]>(() =>
    Array.from({ length: count }, newRowKey),
  );
  let current = keys;
  if (keys.length !== count) {
    current =
      count > keys.length
        ? [...keys, ...Array.from({ length: count - keys.length }, newRowKey)]
        : keys.slice(0, count);
    // Adjusting state from a changed prop during render (react.dev › "Storing
    // information from previous renders").
    setKeys(current);
  }
  return {
    keys: current,
    removeAt: (index) => setKeys(current.filter((_, place) => place !== index)),
  };
}
