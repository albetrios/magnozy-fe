import { useTranslation } from 'react-i18next';

import { LOCALE_KEYS, LOCALE_NS } from '@/lib/i18n/locale.constants.ts';
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { SkeletonRows } from '@/shared/components/SkeletonRows/index.ts';
import { useShowAfter } from '@/shared/hooks/useShowAfter/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';

/** The editor sheet's frame — `BroadcastEditor`'s own classes, so nothing moves when it takes over. */
export const EDITOR_SHEET_CLASS =
  'flex flex-col md:h-[min(92dvh,56.25rem)] md:data-[vaul-drawer-direction=bottom]:max-h-[92dvh]';

/**
 * The broadcast editor while what it needs loads (fix-design-ditto, BRIEF item 8): the sheet
 * opens at once at the editor's size — never a dead click — and shows its skeleton only when the
 * wait passes 200ms. The editor then takes this frame over without sliding up again.
 */
export function EditorLoadingSheet({
  /** The editor's page id; the loading sheet is `<testId>-loading`, so tests can tell the two apart. */
  testId,
  onClose,
}: {
  testId: string;
  onClose: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { t: tLocale } = useTranslation(LOCALE_NS);
  const showSkeleton = useShowAfter();
  return (
    <BottomSheet open onOpenChange={(open) => (open ? undefined : onClose())}>
      <BottomSheetContent
        size="wide"
        fullScreenOnPhone
        aria-describedby={undefined}
        data-testid={`${testId}-loading`}
        aria-busy="true"
        className={`${EDITOR_SHEET_CLASS} p-6`}
      >
        <BottomSheetTitle className="sr-only">
          {t(BROADCASTS_KEYS.editor.aria)}
        </BottomSheetTitle>
        {showSkeleton ? (
          <SkeletonRows
            rows={5}
            shimmer
            label={tLocale(LOCALE_KEYS.loading)}
            rowClassName="h-20"
          />
        ) : null}
      </BottomSheetContent>
    </BottomSheet>
  );
}
