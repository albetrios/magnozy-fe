import { useTranslation } from 'react-i18next';

import { Eye } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';

/** The read-only builder's note (D8): Viewers look, but cannot change anything. */
export function ViewerBanner() {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <p
      role="status"
      data-testid={IDS.viewerBanner}
      data-slot="viewer-banner"
      className="bg-tone-sky text-tone-sky-foreground mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-[0.8125rem] font-semibold"
    >
      <Eye aria-hidden className="size-4 flex-none" />
      {t(KEYS.viewerBanner)}
    </p>
  );
}
