import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { broadcastFixture } from '../../shared/broadcasts.fixtures.ts';
import { BroadcastCard } from './BroadcastCard.tsx';

function renderCard(overrides: Parameters<typeof broadcastFixture>[0], canWrite = true) {
  const onOpenReport = vi.fn();
  const onAction = vi.fn();
  render(
    <ul>
      <BroadcastCard
        broadcast={broadcastFixture(overrides)}
        index={0}
        segments={[]}
        canWrite={canWrite}
        onOpenReport={onOpenReport}
        onAction={onAction}
      />
    </ul>,
  );
  return { onOpenReport, onAction };
}

describe('BroadcastCard', () => {
  it('gives a draft Edit and Delete, and no report', () => {
    const { onAction, onOpenReport } = renderCard({ status: 'draft' });
    expect(screen.queryByRole('button', { name: /card.open/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('broadcast-delete-bc_1'));
    expect(onAction).toHaveBeenCalledWith(
      'delete',
      expect.objectContaining({ id: 'bc_1' }),
    );
    expect(screen.getByTestId('broadcast-edit-bc_1')).toBeInTheDocument();
    expect(onOpenReport).not.toHaveBeenCalled();
  });

  it('opens a sent broadcast’s report on click and Enter', () => {
    const { onOpenReport } = renderCard({ status: 'done' });
    const card = screen.getByTestId('broadcast-card-bc_1')
      .firstElementChild as HTMLElement;
    fireEvent.click(card);
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(onOpenReport).toHaveBeenCalledTimes(2);
  });

  it('shows live progress while sending', () => {
    renderCard({
      status: 'sending',
      numbers: { matched: 10, sent: 5, skipped: 0, failed: 0, replies: 0, taps: 0 },
    });
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  });

  it('gives viewers no actions', () => {
    renderCard({ status: 'draft' }, false);
    expect(screen.queryByTestId('broadcast-edit-bc_1')).not.toBeInTheDocument();
  });
});
