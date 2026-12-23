import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { broadcastFixture } from '../../shared/broadcasts.fixtures.ts';
import { BroadcastCard } from './BroadcastCard.tsx';

function renderCard(
  overrides: Parameters<typeof broadcastFixture>[0],
  canWrite = true,
  isPaused = false,
) {
  const onOpenReport = vi.fn();
  const onAction = vi.fn();
  render(
    <ul>
      <BroadcastCard
        broadcast={broadcastFixture(overrides)}
        index={0}
        segments={[]}
        isPaused={isPaused}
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
    expect(document.querySelector('[data-slot="broadcast-open"]')).toBeNull();
    fireEvent.click(screen.getByTestId('broadcast-delete-bc_1'));
    expect(onAction).toHaveBeenCalledWith(
      'delete',
      expect.objectContaining({ id: 'bc_1' }),
    );
    expect(screen.getByTestId('broadcast-edit-bc_1')).toBeInTheDocument();
    expect(onOpenReport).not.toHaveBeenCalled();
  });

  it('opens a sent broadcast’s report from the name, the card’s one control', () => {
    const { onOpenReport } = renderCard({ status: 'done' });
    const card = screen.getByTestId('broadcast-card-bc_1')
      .firstElementChild as HTMLElement;
    // No box with a button role wraps the heading and the actions (nested-interactive).
    expect(card).not.toHaveAttribute('role');
    const open = card.querySelector<HTMLButtonElement>('[data-slot="broadcast-open"]');
    expect(open).toHaveAccessibleName(/Spring drop/);
    if (open) fireEvent.click(open);
    expect(onOpenReport).toHaveBeenCalledTimes(1);
  });

  it('keeps an action click from opening the report', () => {
    const { onOpenReport, onAction } = renderCard({ status: 'done' });
    const action = screen
      .getAllByRole('button')
      .find((button) => button.dataset.slot !== 'broadcast-open');
    expect(action).toBeDefined();
    if (action) fireEvent.click(action);
    expect(onOpenReport).not.toHaveBeenCalled();
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('shows live progress while sending', () => {
    renderCard({
      status: 'sending',
      numbers: {
        matched: 10,
        sent: 5,
        unconfirmed: 0,
        skipped: 0,
        failed: 0,
        replies: 0,
        taps: 0,
      },
    });
    expect(screen.getByText('5 of 10 sent')).toBeInTheDocument();
  });

  it('shows the numbers of one waiting for chats and opens its report (#21)', () => {
    const { onOpenReport } = renderCard({
      status: 'waiting_for_chats',
      started_at: '2026-12-12T04:30:00.000Z',
      ends_at: '2026-12-13T04:30:00.000Z',
      numbers: {
        matched: 6,
        sent: 2,
        unconfirmed: 0,
        skipped: 0,
        failed: 0,
        replies: 1,
        taps: 0,
      },
    });
    for (const [label, value] of [
      ['Sent', '2'],
      ['Replied', '1'],
      ['Tapped', '0'],
    ] as const) {
      expect(screen.getByText(label).parentElement).toHaveTextContent(value);
    }
    fireEvent.click(screen.getByRole('button', { name: /Open the report/ }));
    expect(onOpenReport).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('broadcast-edit-bc_1')).toBeInTheDocument();
    expect(screen.getByTestId('broadcast-cancel-bc_1')).toBeInTheDocument();
  });

  it('says no "To N people" before the send has built its audience', () => {
    renderCard({ status: 'scheduled', scheduled_at: '2026-12-12T04:30:00.000Z' });
    expect(screen.queryByText(/^To \d/)).not.toBeInTheDocument();
  });

  it('says no "To 0 people" while a send is still building its audience', () => {
    renderCard({ status: 'sending', started_at: '2026-12-12T04:30:00.000Z' });
    expect(screen.queryByText(/^To \d/)).not.toBeInTheDocument();
  });

  it('says who it went to once the send started', () => {
    renderCard({
      status: 'done',
      started_at: '2026-12-12T04:30:00.000Z',
      numbers: {
        matched: 4,
        sent: 4,
        unconfirmed: 0,
        skipped: 0,
        failed: 0,
        replies: 0,
        taps: 0,
      },
    });
    expect(screen.getByText('To 4 people')).toBeInTheDocument();
  });

  it('reads "On hold" while Instagram stopped the sending, unless the account is paused (bug 26)', () => {
    const stopped = {
      status: 'sending',
      sending_stop: { reason: 'login_expired', stop_until: null },
    } as const;
    renderCard(stopped);
    expect(screen.getAllByText('On hold').length).toBeGreaterThan(0);
    expect(screen.queryByText('Sending')).not.toBeInTheDocument();
    expect(screen.getByTestId('broadcast-card-bc_1')).toHaveAttribute(
      'data-status',
      'sending',
    );
    cleanup();

    renderCard(stopped, true, true);
    expect(screen.queryByText('On hold')).not.toBeInTheDocument();
    expect(screen.getAllByText('Sending').length).toBeGreaterThan(0);
  });

  it('gives viewers no actions', () => {
    renderCard({ status: 'draft' }, false);
    expect(screen.queryByTestId('broadcast-edit-bc_1')).not.toBeInTheDocument();
  });
});
