import { render, screen, within } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';

import i18n from '@/lib/i18n/i18n.ts';
import enBroadcasts from '@/locales/en/broadcasts.json';

import { BROADCASTS_NS, reportTileTestId } from '../../../broadcasts.constants.ts';
import { broadcastFixture } from '../../../shared/broadcasts.fixtures.ts';
import type { Broadcast } from '../../../shared/broadcasts-contracts.ts';
import type { Tile } from './funnel-tiles.ts';
import { FunnelTiles } from './FunnelTiles.tsx';

/** Draws the tiles of a broadcast with these numbers; the rest stay zero. */
function renderTiles(
  status: Broadcast['status'],
  numbers: Partial<Broadcast['numbers']> = {},
) {
  const broadcast = broadcastFixture({ status });
  render(
    <FunnelTiles
      broadcast={{ ...broadcast, numbers: { ...broadcast.numbers, ...numbers } }}
    />,
  );
}

/** A tile's own words: its number, its label and its note. */
function tileText(key: Tile['key']): (string | null)[] {
  return within(screen.getByTestId(reportTileTestId(key)))
    .getAllByText(/.+/, { selector: 'span' })
    .map((line) => line.textContent);
}

/** The number a tile shows. */
const tileNumber = (key: Tile['key']) => Number(tileText(key)[0]);

describe('FunnelTiles', () => {
  beforeAll(() => {
    i18n.addResourceBundle('en', BROADCASTS_NS, enBroadcasts, true, true);
  });

  it('draws six tiles', () => {
    renderTiles('done');
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
  });

  it('shows a dash for rates with nothing sent', () => {
    renderTiles('draft');
    expect(tileText('replied')).toEqual(['0', 'Replied', '—']);
    expect(tileText('tapped')).toEqual(['0', 'Tapped', '—']);
  });

  describe('Sent', () => {
    it('counts who still waits while sending, ahead of the unconfirmed', () => {
      renderTiles('sending', { matched: 10, sent: 4, unconfirmed: 2, skipped: 1 });
      expect(tileText('sent')).toEqual(['4', 'Sent', '5 still waiting']);
    });

    it('names the unconfirmed once nobody waits, even before it is done', () => {
      renderTiles('sending', { matched: 5, sent: 4, unconfirmed: 1, skipped: 1 });
      expect(tileText('sent')).toEqual(['4', 'Sent', '1 not confirmed by Instagram']);
    });

    it('adds up to Matched when done, the unconfirmed inside Sent', () => {
      renderTiles('done', {
        matched: 10,
        sent: 7,
        unconfirmed: 2,
        skipped: 2,
        failed: 1,
      });
      expect(tileText('sent')).toEqual(['7', 'Sent', '2 not confirmed by Instagram']);
      expect(tileNumber('matched')).toBe(
        tileNumber('sent') + tileNumber('skipped') + tileNumber('failed'),
      );
    });

    it('says delivered when Instagram confirmed everyone', () => {
      renderTiles('done', { matched: 4, sent: 4 });
      expect(tileText('sent')).toEqual(['4', 'Sent', 'delivered to Instagram']);
    });
  });

  it('counts people who tapped, as a share of sent', () => {
    renderTiles('done', { matched: 2, sent: 2, taps: 2 });
    expect(tileText('tapped')).toEqual(['2', 'Tapped', '100% of sent']);
  });

  describe('Skipped', () => {
    it('points to the list and never names a reason', () => {
      renderTiles('done', { matched: 3, sent: 1, skipped: 2 });
      expect(tileText('skipped')).toEqual(['2', 'Skipped', 'the list below says why']);
      expect(screen.getByTestId(reportTileTestId('skipped'))).not.toHaveTextContent(
        /24-hour|window|opted out|automation/i,
      );
    });

    it('says so when nobody was skipped', () => {
      renderTiles('done', { matched: 1, sent: 1 });
      expect(tileText('skipped')).toEqual(['0', 'Skipped', 'nobody skipped']);
    });
  });
});
