import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { House } from '@/shared/icons/index.ts';

import {
  DASHBOARD_KEYS,
  DASHBOARD_NS,
  DASHBOARD_TEST_IDS,
} from './dashboard.constants.ts';

/**
 * The organization's home. A placeholder until the first product feature lands:
 * the shell (header, ⌘K, account menu, Settings) is all there is to use for now.
 */
export function DashboardPage() {
  const { t } = useTranslation(DASHBOARD_NS);
  return (
    <div
      data-testid={DASHBOARD_TEST_IDS.page}
      className="flex min-h-[60vh] flex-col justify-center"
    >
      <EmptyState
        tone="sky"
        icon={<House />}
        headingLevel={1}
        title={t(DASHBOARD_KEYS.title)}
        description={t(DASHBOARD_KEYS.emptyDescription)}
      />
    </div>
  );
}
