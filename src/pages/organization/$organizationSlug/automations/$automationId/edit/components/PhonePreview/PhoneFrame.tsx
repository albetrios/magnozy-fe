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

/**
 * The side keys, placed as on the prototype's body (H:9231–9235): silent switch and the two
 * volume keys on the start edge, power and the camera-control key on the end edge.
 */
const SIDE_KEYS = [
  'start-[-2.5px] top-[17%] h-[4.4%]',
  'start-[-2.5px] top-[25%] h-[8%]',
  'start-[-2.5px] top-[35%] h-[8%]',
  'end-[-2.5px] top-[27%] h-[12.5%]',
  'end-[-2.5px] top-[58%] h-[6%] opacity-80',
] as const;

/** The status bar over the screen: the time, signal, Wi-Fi and battery (H:9239–9244). */
function StatusBar() {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-12 items-center justify-between px-7 pt-1"
    >
      <span className="text-[0.8125rem] font-bold tracking-[-0.01em]">
        {t(KEYS.preview.clock)}
      </span>
      <span className="inline-flex items-center gap-1.25">
        <svg aria-hidden viewBox="0 0 18 12" className="h-2.75 w-4 fill-current">
          <rect x="0" y="8" width="3" height="4" rx=".8" />
          <rect x="5" y="5.5" width="3" height="6.5" rx=".8" />
          <rect x="10" y="3" width="3" height="9" rx=".8" />
          <rect x="15" y="0" width="3" height="12" rx=".8" />
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 16 12"
          className="h-2.75 w-3.75 fill-none stroke-current stroke-2"
          strokeLinecap="round"
        >
          <path d="M1.5 4.3a9.3 9.3 0 0 1 13 0" />
          <path d="M4 6.9a5.7 5.7 0 0 1 8 0" />
          <circle cx="8" cy="9.9" r=".9" className="fill-current stroke-none" />
        </svg>
        <span className="inline-flex items-center gap-px">
          <span className="inline-block h-2.75 w-5.75 rounded-xs border-[1.2px] border-current p-0.5 opacity-95">
            <span className="block h-full w-[78%] rounded-xs bg-current" />
          </span>
          <span className="h-1 w-0.5 rounded-e-xs bg-current opacity-60" />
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
 * The phone mockup, a ditto of the prototype's (`[data-fw-phone]`, H:9229–9300): a 300 × 624
 * body — as tall as the window allows, never over 624px — with a titanium rim, a black bezel,
 * the side keys, the status bar and Dynamic Island over the screen and the home indicator.
 * During a dry run a chip under the island names the step (the prototype's "② Comment
 * detected"), except on the notification frame.
 */
export function PhoneFrame({ stage, kind, children }: PhoneFrameProps) {
  const { t } = useTranslation(BUILDER_NS);
  const showChip = stage !== null && stage !== 'notification';
  return (
    <div
      data-slot="phone"
      className="relative mx-auto aspect-[300/624] h-[min(39rem,calc(100dvh-11rem))] max-w-full flex-none"
    >
      {SIDE_KEYS.map((place) => (
        <span
          key={place}
          aria-hidden
          className={cn('phone-key absolute w-0.75', place)}
        />
      ))}
      <div className="phone-rim absolute inset-0 p-1">
        <div className="phone-bezel size-full p-1">
          <div
            data-slot="phone-screen"
            className="phone-screen bg-card text-foreground relative flex size-full flex-col overflow-hidden"
          >
            <StatusBar />
            <span
              aria-hidden
              data-slot="pill"
              className="bg-phone-bezel absolute start-1/2 top-2.5 z-20 h-6.5 w-[31%] -translate-x-1/2 rounded-full rtl:translate-x-1/2"
            >
              <span className="bg-night absolute end-2.25 top-1/2 size-2.25 -translate-y-1/2 rounded-full" />
            </span>
            {showChip ? (
              <output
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
              </output>
            ) : null}
            {/* A phone shows no scrollbar: the screen scrolls (should it need to) without one. */}
            <div className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto overscroll-contain px-3 pt-11 pb-2.5 [&::-webkit-scrollbar]:hidden">
              {children}
            </div>
            <span
              aria-hidden
              data-slot="pill"
              className="bg-foreground pointer-events-none absolute start-1/2 bottom-1.75 z-20 h-1.25 w-[36%] -translate-x-1/2 rounded-full opacity-85 rtl:translate-x-1/2"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
