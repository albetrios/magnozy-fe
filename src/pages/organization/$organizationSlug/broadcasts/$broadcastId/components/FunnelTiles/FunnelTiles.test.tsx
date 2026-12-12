import { render, screen } from '@testing-library/react';
import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { broadcastFixture } from '../../../shared/broadcasts.fixtures.ts';
import { tilesOf } from './funnel-tiles.ts';
import { FunnelTiles } from './FunnelTiles.tsx';

const t = ((key: string, options?: Record<string, unknown>) =>
  `${key}${options ? JSON.stringify(options) : ''}`) as unknown as TFunction;

describe('FunnelTiles', () => {
  it('draws six tiles', () => {
    render(<FunnelTiles broadcast={broadcastFixture({ status: 'done' })} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
  });

  it('shows a dash for rates with nothing sent', () => {
    const tiles = tilesOf(t, broadcastFixture(), String);
    expect(tiles.find((tile) => tile.key === 'replied')?.sub).toBe('report.subs.none');
  });

  it('counts who still waits while sending', () => {
    const tiles = tilesOf(
      t,
      broadcastFixture({
        status: 'sending',
        numbers: { matched: 10, sent: 4, skipped: 1, failed: 0, replies: 0, taps: 0 },
      }),
      String,
    );
    expect(tiles[1]?.sub).toBe('report.subs.waiting{"count":5,"formattedCount":"5"}');
  });
});
