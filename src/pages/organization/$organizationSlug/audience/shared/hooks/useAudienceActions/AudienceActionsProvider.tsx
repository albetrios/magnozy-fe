import type { ReactNode } from 'react';

import {
  type AudienceActions,
  AudienceActionsContext,
} from './audience-actions-context.ts';

/** The audience page hands its deletions and account down to its child routes. */
export function AudienceActionsProvider({
  deletion,
  accountId,
  children,
}: AudienceActions & { children: ReactNode }) {
  return (
    <AudienceActionsContext value={{ deletion, accountId }}>
      {children}
    </AudienceActionsContext>
  );
}
