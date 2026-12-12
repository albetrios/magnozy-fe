import { createContext } from 'react';

import type { DeletionInput } from '../useDeferredDeletion/index.ts';

/** What the audience page lends the contact drawer. */
export interface AudienceActions {
  /** The page's deferred deletions (D34) — the drawer closes, the timer stays. */
  deletion: { schedule: (input: DeletionInput) => void };
  /** The account the page shows. */
  accountId: string | null;
}

export const AudienceActionsContext = createContext<AudienceActions | null>(null);
