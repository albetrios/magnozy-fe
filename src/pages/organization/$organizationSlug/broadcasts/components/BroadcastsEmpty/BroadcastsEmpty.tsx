import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Megaphone, Plus } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../broadcasts.constants.ts';

const KEYS = BROADCASTS_KEYS.empty;

/**
 * The list's empty states (broadcasts.md › States): none yet (with New
 * broadcast for writers), nothing in this status, or no name match.
 */
export function BroadcastsEmpty({
  reason,
  canWrite,
  onCreate,
  onShowAll,
}: {
  reason: 'none' | 'status' | 'search';
  canWrite: boolean;
  onCreate: () => void;
  /** Clear the search and the status ("Show all"). */
  onShowAll?: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  if (reason === 'status' || reason === 'search') {
    return (
      <EmptyState
        variant="compact"
        tone="butter"
        icon={<Megaphone />}
        title={t(reason === 'status' ? KEYS.statusTitle : KEYS.searchTitle)}
        description={t(reason === 'status' ? KEYS.statusBody : KEYS.searchBody)}
        action={
          onShowAll ? (
            <Button
              type="button"
              data-testid={BROADCASTS_TEST_IDS.emptyShowAll}
              onClick={onShowAll}
            >
              {t(KEYS.showAll)}
            </Button>
          ) : undefined
        }
      />
    );
  }
  return (
    <EmptyState
      tone="butter"
      icon={<Megaphone />}
      title={t(KEYS.title)}
      description={t(KEYS.body)}
      action={
        canWrite ? (
          <Button
            type="button"
            data-testid={BROADCASTS_TEST_IDS.emptyCreate}
            onClick={onCreate}
          >
            <Plus aria-hidden />
            {t(BROADCASTS_KEYS.new)}
          </Button>
        ) : undefined
      }
    />
  );
}
