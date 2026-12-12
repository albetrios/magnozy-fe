import { createContext } from 'react';

/** What the audience page lends the contact drawer. */
export interface AudienceActions {
  /**
   * Delete one contact behind the 7,000ms Undo toast (D34). The page owns
   * the timer, so closing the drawer does not drop the pending erase.
   */
  removeContact: (contact: { id: string; handle: string }) => void;
  /** The account the page shows. */
  accountId: string | null;
}

export const AudienceActionsContext = createContext<AudienceActions | null>(null);
