import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState, EmptyStateAction } from '@/shared/components/EmptyState/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { SkeletonRows } from '@/shared/components/SkeletonRows/index.ts';
import { Zap } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import type { EmptyReason } from '../../automations.model.ts';

/**
 * Props for the automations list state: loading, error and empty states, with the rows as
 * children once ready.
 */
export interface ListStateProps {
  state: 'loading' | 'error' | 'ready';
  isRetrying: boolean;
  onRetry: () => void;
  empty: EmptyReason | null;
  canCreate: boolean;
  onNew: () => void;
  onShowAll: () => void;
  /** The rows, shown once loaded and not empty. */
  children: ReactNode;
}

/**
 * The list's states in place of its rows: three skeleton rows while loading, a retry on
 * error, the fresh empty state (New automation) for an account with none, the filtered one
 * ("Show all automations") when the controls hide every row, else the rows.
 */
export function ListState({
  state,
  isRetrying,
  onRetry,
  empty,
  canCreate,
  onNew,
  onShowAll,
  children,
}: ListStateProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  if (state === 'loading') {
    return (
      <div data-testid={IDS.skeleton}>
        <SkeletonRows rows={3} shimmer label={t(KEYS.list.loading)} rowClassName="h-24" />
      </div>
    );
  }
  if (state === 'error') {
    return (
      <div data-testid={IDS.retry}>
        <RetryError
          message={t(KEYS.list.error)}
          onRetry={onRetry}
          isRetrying={isRetrying}
        />
      </div>
    );
  }
  if (empty === 'fresh') {
    return (
      <EmptyState
        testId={IDS.empty}
        tone="lavender"
        icon={<Zap />}
        title={t(KEYS.empty.freshTitle)}
        description={t(KEYS.empty.freshBody)}
        action={
          canCreate ? (
            <EmptyStateAction data-testid={IDS.emptyNew} onClick={onNew}>
              {t(KEYS.rail.new)}
            </EmptyStateAction>
          ) : undefined
        }
      />
    );
  }
  if (empty) {
    return (
      <EmptyState
        testId={IDS.empty}
        variant="compact"
        tone="lavender"
        icon={<Zap />}
        title={t(KEYS.empty.filtered(empty))}
        description={t(KEYS.empty.filteredBody)}
        action={
          <EmptyStateAction icon={null} data-testid={IDS.showAll} onClick={onShowAll}>
            {t(KEYS.empty.showAll)}
          </EmptyStateAction>
        }
      />
    );
  }
  return children;
}
