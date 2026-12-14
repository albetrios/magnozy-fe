import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';

/**
 * How far the page scrolls before the stats come in — the middle of the prototype's
 * scroll-linked `fw-statin` range (170–310px, H:895), so the stats join the bar as the hero
 * that already says them scrolls away.
 */
export const LIVE_STATS_REVEAL_AT = 240;

/** Whether the shell's scrolling `<main>` has passed {@link LIVE_STATS_REVEAL_AT}. */
function useScrolledPastHero(): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('[data-slot="app-main"]');
    if (!main) return;
    const onScroll = () => setPast(main.scrollTop >= LIVE_STATS_REVEAL_AT);
    onScroll();
    main.addEventListener('scroll', onScroll, { passive: true });
    return () => main.removeEventListener('scroll', onScroll);
  }, []);
  return past;
}

/**
 * The top bar's live stats (shell.md › Header slot 4, H:1854): a live dot, "N live", then
 * "· 4.9k runs" — DM Mono, muted, `aria-hidden` (the Automations badge and page say it in words).
 * Hidden below 900px; the runs part from 1240px only. Like the prototype it fades in once the
 * page scrolls past the hero (H:568, 895), and is simply shown under reduced motion (H:900).
 */
export function LiveStats({
  liveCount,
  runsStarted,
}: {
  liveCount: number;
  runsStarted: number;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  const { formatNumber } = useLocaleFormat();
  const reduceMotion = useThemeStore((state) => state.reduceMotion);
  const scrolled = useScrolledPastHero();
  const shown = scrolled || reduceMotion;
  const runs = formatNumber(runsStarted, {
    notation: 'compact',
    maximumFractionDigits: 1,
  });
  return (
    <div
      aria-hidden
      data-testid="header-live-stats"
      data-shown={shown ? 'true' : 'false'}
      className={cn(
        'text-muted-foreground text-tiny me-1 hidden items-center gap-1.75 font-mono whitespace-nowrap transition-[opacity,translate] duration-300 ease-out min-[56.25rem]:flex',
        'motion-reduce:translate-y-0 motion-reduce:opacity-100',
        shown ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0',
      )}
    >
      <span className="bg-success size-1.75 flex-none rounded-full" />
      <span>{t(LAYOUT_KEYS.app.shell.liveStat, { count: liveCount })}</span>
      <span className="hidden min-[77.5rem]:inline">
        {t(LAYOUT_KEYS.app.shell.runsStat, { runs })}
      </span>
    </div>
  );
}
