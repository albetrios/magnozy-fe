import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { dryChipKey, type DryStage, type SourceKind } from '../../edit.preview.ts';

/** The status bar: the time, the Dynamic-Island pill, signal and battery. */
function StatusBar() {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div
      aria-hidden
      className="relative flex h-11 flex-none items-center justify-between px-6 text-[0.8125rem] font-semibold"
    >
      <span>{t(KEYS.preview.clock)}</span>
      <span
        data-slot="pill"
        className="bg-foreground absolute start-1/2 top-2 h-6.5 w-24 -translate-x-1/2 rounded-full rtl:translate-x-1/2"
      />
      <span className="flex items-end gap-0.5">
        <span className="bg-foreground h-1.5 w-0.75 rounded-xs" />
        <span className="bg-foreground h-2 w-0.75 rounded-xs" />
        <span className="bg-foreground h-2.5 w-0.75 rounded-xs" />
        <span className="border-foreground ms-1.5 flex h-3 w-5.5 items-center rounded-xs border-[1.5px] p-px">
          <span className="bg-foreground h-full w-3/4 rounded-xs" />
        </span>
      </span>
    </div>
  );
}

/** Props for the phone frame: the screen, and the dry-run frame for its step chip. */
export interface PhoneFrameProps {
  stage: DryStage | null;
  kind: SourceKind;
  children: ReactNode;
}

/**
 * The phone mockup (automation-builder.md › Preview: 290px wide, 9:41 status bar, Dynamic
 * Island, home indicator). During a dry run a chip under the island names the step (the
 * prototype's "② Comment detected"), except on the notification frame.
 */
export function PhoneFrame({ stage, kind, children }: PhoneFrameProps) {
  const { t } = useTranslation(BUILDER_NS);
  const showChip = stage !== null && stage !== 'notification';
  return (
    <div
      data-slot="phone"
      className="bg-background border-foreground relative mx-auto flex min-h-0 w-full max-w-72.5 flex-1 flex-col overflow-hidden rounded-4xl border-[9px] shadow-(--elevation-card) max-md:min-h-150 max-md:flex-none"
    >
      <StatusBar />
      {showChip ? (
        <p
          role="status"
          data-testid={IDS.dryChip}
          className={cn(
            'bg-background absolute start-1/2 top-12 z-10 flex -translate-x-1/2 items-center gap-2 rounded-lg border-[1.5px] px-3 py-2 text-[0.75rem] font-semibold whitespace-nowrap rtl:translate-x-1/2',
            stage === 'complete' ? 'border-success' : 'border-primary',
          )}
        >
          {stage === 'complete' ? (
            <span
              aria-hidden
              data-slot="pill"
              className="bg-success size-2.25 rounded-full"
            />
          ) : (
            <Spinner className="text-primary size-3.5" />
          )}
          {t(dryChipKey(stage, kind))}
        </p>
      ) : null}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">{children}</div>
      <span
        aria-hidden
        data-slot="pill"
        className="bg-foreground mx-auto mb-2 h-1.25 w-28 flex-none rounded-full"
      />
    </div>
  );
}
