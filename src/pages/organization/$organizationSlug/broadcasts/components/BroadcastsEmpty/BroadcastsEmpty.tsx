import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Megaphone } from '@/shared/icons/index.ts';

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
  // None yet: the prototype's own card (broadcasts bcNoRows) — a dashed 24px card, 60px
  // padding, a 60px mint tile tilted -6°, the 22px title, a 14.5px line and the text-only
  // 44px New broadcast (the same shape as the automations list's empty card).
  return (
    <div
      data-testid="empty-state"
      data-slot="card"
      className="bg-card flex flex-col items-center rounded-2xl border border-dashed px-5 py-15 text-center"
    >
      <span
        aria-hidden="true"
        className="bg-tone-mint text-foreground mb-4 inline-flex size-15 shrink-0 -rotate-6 items-center justify-center rounded-xl [&_svg]:size-6.5"
      >
        <Megaphone />
      </span>
      <h3 className="font-heading text-foreground text-[1.375rem] leading-[1.2] font-extrabold tracking-[-0.03em] text-balance">
        {t(KEYS.title)}
      </h3>
      <p className="text-muted-foreground mx-auto mt-2 max-w-100 text-[0.90625rem] leading-normal text-pretty">
        {t(KEYS.body)}
      </p>
      {canWrite ? (
        <Button
          type="button"
          data-testid={BROADCASTS_TEST_IDS.emptyCreate}
          onClick={onCreate}
          className="mt-4.5 min-h-11 rounded-md px-4 text-sm font-bold"
        >
          {t(BROADCASTS_KEYS.new)}
        </Button>
      ) : null}
    </div>
  );
}
