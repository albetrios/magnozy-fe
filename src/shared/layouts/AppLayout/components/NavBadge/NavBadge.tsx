import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';

/** What a nav item counts: live automations (lilac) or unread conversations (pink). */
export interface NavCount {
  count: number;
  kind: 'live' | 'unread';
}

/**
 * A nav item's count (shell.md › Navigation, `fwNavCount` H:5015): a 20px pill, min 20px wide,
 * 11.5px/700 ink on lilac for live automations or on pink for unread conversations. A count of 0
 * draws nothing. The number is for the eye; screen readers hear "3 unread conversations".
 */
export function NavBadge({ value, className }: { value: NavCount; className?: string }) {
  const { t } = useTranslation(LAYOUT_NS);
  const { formatNumber } = useLocaleFormat();
  if (value.count <= 0) return null;
  const label =
    value.kind === 'live'
      ? t(LAYOUT_KEYS.app.shell.liveBadge, { count: value.count })
      : t(LAYOUT_KEYS.app.shell.unreadBadge, { count: value.count });
  return (
    <span
      data-slot="pill"
      data-testid={`nav-badge-${value.kind}`}
      className={cn(
        'text-count-foreground text-tiny inline-flex h-5 min-w-5 flex-none items-center justify-center rounded-full px-1.5 leading-none font-bold tabular-nums',
        value.kind === 'live' ? 'bg-count-live' : 'bg-count-unread',
        className,
      )}
    >
      <span aria-hidden>{formatNumber(value.count)}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
