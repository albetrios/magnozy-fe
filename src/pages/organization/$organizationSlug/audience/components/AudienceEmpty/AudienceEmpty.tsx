import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Users } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';

/**
 * The table's empty state (audience.md › States): "Your audience starts
 * here", or — with a search, tag or rule on — "Nobody matches" and Clear
 * filters.
 */
export function AudienceEmpty({
  filtered,
  onClear,
}: {
  filtered: boolean;
  onClear: () => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  if (!filtered) {
    return (
      <EmptyState
        variant="compact"
        tone="lavender"
        icon={<Users />}
        title={t(AUDIENCE_KEYS.empty.title)}
        description={t(AUDIENCE_KEYS.empty.body)}
      />
    );
  }
  return (
    <EmptyState
      variant="compact"
      tone="sky"
      icon={<Users />}
      title={t(AUDIENCE_KEYS.empty.filteredTitle)}
      description={t(AUDIENCE_KEYS.empty.filteredBody)}
      action={
        <Button
          type="button"
          variant="outline"
          data-testid={AUDIENCE_TEST_IDS.emptyClear}
          onClick={onClear}
        >
          {t(AUDIENCE_KEYS.empty.clear)}
        </Button>
      }
    />
  );
}
