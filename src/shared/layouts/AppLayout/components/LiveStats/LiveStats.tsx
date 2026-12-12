import { useTranslation } from 'react-i18next';

import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';

/**
 * The top bar's live stats (shell.md › Header slot 4, H:1854): a live dot, "N live", then
 * "· 4.9k runs" — DM Mono, muted, `aria-hidden` (the Automations badge and page say it in words).
 * Hidden below 900px; the runs part from 1240px only.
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
  const runs = formatNumber(runsStarted, {
    notation: 'compact',
    maximumFractionDigits: 1,
  });
  return (
    <div
      aria-hidden
      data-testid="header-live-stats"
      className="text-muted-foreground text-tiny me-1 hidden items-center gap-1.75 font-mono whitespace-nowrap min-[56.25rem]:flex"
    >
      <span className="bg-success size-1.75 flex-none rounded-full" />
      <span>{t(LAYOUT_KEYS.app.shell.liveStat, { count: liveCount })}</span>
      <span className="hidden min-[77.5rem]:inline">
        {t(LAYOUT_KEYS.app.shell.runsStat, { runs })}
      </span>
    </div>
  );
}
