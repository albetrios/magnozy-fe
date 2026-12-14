import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import {
  appSplashElapsedMs,
  appSplashSlotHost,
  holdAppSplashOffline,
  reloadFromAppSplash,
  SPLASH_BLOCK_AT_MS,
} from '@/lib/app-splash.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus/index.ts';

import {
  SPLASH_KEYS,
  SPLASH_NS,
  SPLASH_SLOW_AT_MS,
  SPLASH_TEST_IDS,
  SPLASH_TIMEOUT_AT_MS,
} from './app-splash.constants.ts';

/** What the boot knows when the slot mounts — see {@link AppSplashSlot}. */
export interface AppSplashSlotProps {
  /** `navigator.onLine === false` when the app mounted: the splash holds until Retry. */
  offlineAtMount: boolean;
  /** The boot lands in the org layout, whose first load says what it is getting ready. */
  greets: boolean;
}

/**
 * The block's beat, measured now: 1,900ms into the splash, or at once when the
 * slot mounted after it. `at` is when it was measured — the delay counts from there.
 */
function blockTiming(): { at: number; style: CSSProperties } {
  const at = performance.now();
  const delay = Math.max(0, Math.round(SPLASH_BLOCK_AT_MS - appSplashElapsedMs()));
  return { at, style: { '--app-splash-block-delay': `${delay}ms` } as CSSProperties };
}

type Wait = 'normal' | 'slow' | 'timedOut';

/**
 * How long the boot has been going, on the splash's own clock (D45): the slow
 * line at 8 s, the error notice at 15 s. Measured from the splash's start, so a
 * slot that mounts late does not restart the count.
 */
function useBootWait(): Wait {
  const [wait, setWait] = useState<Wait>(() => {
    const elapsed = appSplashElapsedMs();
    if (elapsed >= SPLASH_TIMEOUT_AT_MS) return 'timedOut';
    return elapsed >= SPLASH_SLOW_AT_MS ? 'slow' : 'normal';
  });
  useEffect(() => {
    const elapsed = appSplashElapsedMs();
    const timers = [
      setTimeout(
        () => setWait((w) => (w === 'normal' ? 'slow' : w)),
        SPLASH_SLOW_AT_MS - elapsed,
      ),
      setTimeout(() => setWait('timedOut'), SPLASH_TIMEOUT_AT_MS - elapsed),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);
  return wait;
}

/** The notice in the splash's error mood: one line and one button that reloads. */
function SplashNotice({
  message,
  action,
  testId,
}: Readonly<{ message: string; action: string; testId: string }>) {
  return (
    <div role="alert" className="app-splash-notice" data-testid={testId}>
      <span className="text-detail text-muted-foreground-strong text-center">
        {message}
      </span>
      <Button
        type="button"
        variant="outline"
        className="text-body text-primary hover:bg-muted dark:bg-background dark:hover:bg-muted h-9 rounded-lg px-3.5 shadow-none"
        data-testid={SPLASH_TEST_IDS.retry}
        onClick={reloadFromAppSplash}
      >
        {action}
      </Button>
    </div>
  );
}

/**
 * The copy under the loader (app-loading.md): the title and its line — the
 * slow line from 8 s — or, offline or past 15 s, the notice and a reload.
 * Mounted the moment it has something to say, timed against the splash's clock.
 */
function SplashBlock({
  offline,
  describes,
}: Readonly<{ offline: boolean; describes: boolean }>) {
  const { t } = useTranslation(SPLASH_NS);
  const blockRef = useRef<HTMLDivElement>(null);
  const [timing] = useState(blockTiming);
  const wait = useBootWait();
  // The delay was measured at render; start the block's animations at that
  // instant, not at the browser's next frame after the commit.
  useLayoutEffect(() => {
    const block = blockRef.current;
    if (!block || typeof block.getAnimations !== 'function') return;
    for (const animation of block.getAnimations({ subtree: true })) {
      animation.startTime = timing.at;
    }
  }, [timing.at]);

  let content = null;
  if (offline) {
    content = (
      <SplashNotice
        message={t(SPLASH_KEYS.offline.message)}
        action={t(SPLASH_KEYS.offline.retry)}
        testId={SPLASH_TEST_IDS.offline}
      />
    );
  } else if (wait === 'timedOut') {
    content = (
      <SplashNotice
        message={t(SPLASH_KEYS.timeout.message)}
        action={t(SPLASH_KEYS.timeout.reload)}
        testId={SPLASH_TEST_IDS.timeout}
      />
    );
  } else if (describes) {
    content = (
      // `max-w-none!`: the HTML's 22rem cap broke the title over two lines at 1440;
      // the design sets it on one (app-loading.md).
      <div
        className="app-splash-progress max-w-none!"
        data-testid={SPLASH_TEST_IDS.progress}
      >
        <span
          className="font-heading text-center text-2xl font-extrabold tracking-[-0.04em]"
          data-testid={SPLASH_TEST_IDS.title}
        >
          {t(SPLASH_KEYS.title)}
        </span>
        <span className="text-muted-foreground text-center text-[14.5px]">
          {wait === 'slow' ? (
            <span data-testid={SPLASH_TEST_IDS.slow}>{t(SPLASH_KEYS.slow)}</span>
          ) : (
            t(SPLASH_KEYS.sub)
          )}
        </span>
      </div>
    );
  }

  if (!content) return null;
  return (
    <div
      ref={blockRef}
      className="app-splash-block"
      style={timing.style}
      data-testid={SPLASH_TEST_IDS.block}
    >
      {content}
    </div>
  );
}

/**
 * The boot splash's React slot: renders the copy into `#app-splash` — the HTML
 * carries none (Q-S1). On the org layout's first load it says "Getting your
 * automations ready…"; offline at mount it shows the notice and Retry and holds
 * the splash until a reload (`holdAppSplashOffline`). A boot still running at
 * 15 s shows the error notice with Reload (D45). Mounted, lazily, by
 * `AppSplashSlotLazy`.
 */
export function AppSplashSlot({ offlineAtMount, greets }: AppSplashSlotProps) {
  const [host] = useState(appSplashSlotHost);
  const online = useOnlineStatus();
  // Decided at mount; re-read on render only to SHOW the notice, never to drop
  // a hold that only Retry may lift.
  const offline = offlineAtMount || !online;

  useLayoutEffect(
    () => (offlineAtMount ? holdAppSplashOffline() : undefined),
    [offlineAtMount],
  );

  if (!host) return null;
  return createPortal(<SplashBlock offline={offline} describes={greets} />, host);
}
