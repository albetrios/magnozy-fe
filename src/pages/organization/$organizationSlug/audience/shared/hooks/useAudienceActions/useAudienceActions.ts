import { use } from 'react';

import {
  type AudienceActions,
  AudienceActionsContext,
} from './audience-actions-context.ts';

/** The audience page's actions; `null` outside it (a test, a stray mount). */
export function useAudienceActions(): AudienceActions | null {
  return use(AudienceActionsContext);
}
