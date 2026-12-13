import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
  reportTileTestId,
} from '../../../broadcasts.constants.ts';
import type { Broadcast } from '../../../shared/broadcasts-contracts.ts';
import { tilesOf } from './funnel-tiles.ts';

const KEYS = BROADCASTS_KEYS.report;

/** A tile's fill: its tone at 42% (broadcast-report.md › Funnel tiles), as literals Tailwind can see. */
const SOFT_FILL: Partial<Record<Tone, string>> = {
  lavender: 'bg-tone-lavender/42',
  mint: 'bg-tone-mint/42',
  butter: 'bg-tone-butter/42',
  blush: 'bg-tone-blush/42',
  sky: 'bg-tone-sky/42',
};

/**
 * The delivery funnel (broadcast-report.md › Funnel tiles): Matched, Sent,
 * Skipped, Failed, Replied and Tapped link — six in a row from 1001px,
 * three per row below. Live while the broadcast sends.
 */
export function FunnelTiles({ broadcast }: { broadcast: Broadcast }) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  return (
    <ul
      aria-label={t(KEYS.funnel)}
      data-testid={BROADCASTS_TEST_IDS.reportFunnel}
      className="grid grid-cols-3 gap-2.5 min-[1001px]:grid-cols-6"
    >
      {tilesOf(t, broadcast, formatNumber).map((tile) => (
        <li
          key={tile.key}
          data-testid={reportTileTestId(tile.key)}
          className={cn(
            // Only the tile takes the tone; the number and label stay ink (prototype).
            'text-foreground flex flex-col gap-0.5 rounded-2xl px-3.5 py-3',
            SOFT_FILL[tile.tone] ?? TONE_CLASSES[tile.tone].bg,
          )}
        >
          <span className="font-mono text-2xl font-semibold">
            {formatNumber(tile.value)}
          </span>
          <span className="text-sm font-bold">{t(KEYS.tiles[tile.key])}</span>
          <span className="text-caption text-muted-foreground leading-snug [overflow-wrap:anywhere]">
            {tile.sub}
          </span>
        </li>
      ))}
    </ul>
  );
}
