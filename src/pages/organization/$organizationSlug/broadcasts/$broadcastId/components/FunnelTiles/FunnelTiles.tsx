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
 * Skipped, Failed, Replied and Tapped — six in a row from 1001px,
 * three per row below. Every tile counts people. Live while the broadcast sends.
 */
export function FunnelTiles({ broadcast }: { broadcast: Broadcast }) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  return (
    <ul
      aria-label={t(KEYS.funnel)}
      data-testid={BROADCASTS_TEST_IDS.reportFunnel}
      className="grid grid-cols-3 gap-2.5 max-md:gap-2 min-[1001px]:grid-cols-6"
    >
      {tilesOf(t, broadcast, formatNumber).map((tile) => (
        <li
          key={tile.key}
          data-testid={reportTileTestId(tile.key)}
          className={cn(
            // Only the tile takes the tone; the number and label stay ink (prototype).
            // Phones: the prototype's compact tile — a 20px number, 13px label, 11.5px note.
            'text-foreground flex flex-col gap-0.5 rounded-lg px-3.5 py-3 max-md:px-2.5 max-md:py-2.5',
            SOFT_FILL[tile.tone] ?? TONE_CLASSES[tile.tone].bg,
          )}
        >
          <span className="font-mono text-2xl font-semibold max-md:text-xl max-md:leading-[1.1]">
            {formatNumber(tile.value)}
          </span>
          <span className="max-md:text-body text-sm font-bold max-md:mt-0.5 max-md:leading-snug">
            {t(KEYS.tiles[tile.key])}
          </span>
          <span className="text-caption text-muted-foreground max-md:text-micro leading-snug [overflow-wrap:anywhere]">
            {tile.sub}
          </span>
        </li>
      ))}
    </ul>
  );
}
