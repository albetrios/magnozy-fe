import { createContext, use } from 'react';

/**
 * Phone Select mode (audience.md › Mobile behaviour): the shared DataTable
 * selects only from md up, so on phones the audience keeps its own selection
 * — a Select / Done toggle, a box on each card, and a floating bar.
 */
export interface PhoneSelection {
  active: boolean;
  selected: ReadonlySet<string>;
}

export const PhoneSelectContext = createContext<PhoneSelection>({
  active: false,
  selected: new Set(),
});

/** The phone selection the cards are under (the table tints the picked cards). */
export function usePhoneSelectState(): PhoneSelection {
  return use(PhoneSelectContext);
}
