import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { Zap } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS,
} from './automations.constants.ts';

/**
 * The organization's home (D69). A placeholder body: the Automations list is
 * built in its own ledger row and replaces this empty state.
 */
export function AutomationsPage() {
  const { t } = useTranslation(AUTOMATIONS_NS);
  return (
    <div
      data-testid={AUTOMATIONS_TEST_IDS.page}
      className="flex min-h-[60vh] flex-col justify-center"
    >
      <EmptyState
        tone="mint"
        icon={<Zap />}
        headingLevel={1}
        title={t(AUTOMATIONS_KEYS.title)}
        description={t(AUTOMATIONS_KEYS.empty)}
      />
    </div>
  );
}
