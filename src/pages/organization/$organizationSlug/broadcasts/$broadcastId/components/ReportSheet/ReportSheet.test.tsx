import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { broadcastFixture } from '../../../shared/broadcasts.fixtures.ts';
import { ReportSheet } from './ReportSheet.tsx';

function renderSheet(overrides: Partial<Parameters<typeof ReportSheet>[0]> = {}) {
  const onClose = vi.fn();
  renderWithProviders(
    <ReportSheet
      testId="broadcast-report"
      broadcast={broadcastFixture({
        status: 'sending',
        numbers: {
          matched: 10,
          sent: 4,
          unconfirmed: 0,
          skipped: 1,
          failed: 0,
          replies: 1,
          taps: 0,
        },
      })}
      handle="@sunny"
      recipients={[]}
      recipientsError={false}
      onRetryRecipients={vi.fn()}
      filter="all"
      onFilterChange={vi.fn()}
      onOpenChat={vi.fn()}
      onClose={onClose}
      {...overrides}
    />,
  );
  return onClose;
}

describe('ReportSheet', () => {
  it('shows the live bar and the funnel while sending', async () => {
    renderSheet();
    expect(await screen.findByTestId('broadcast-report-progress')).toBeInTheDocument();
    expect(screen.getByTestId('broadcast-report-funnel')).toBeInTheDocument();
  });

  it('puts the stop note over the tiles and reads "On hold" (bug 26)', async () => {
    renderSheet({ holdNote: <p data-testid="note">Stopped</p> });
    const note = await screen.findByTestId('note');
    const funnel = screen.getByTestId('broadcast-report-funnel');
    expect(note.compareDocumentPosition(funnel)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByText('On hold')).toBeInTheDocument();
  });

  it('closes from its button', async () => {
    const onClose = renderSheet();
    fireEvent.click(await screen.findByTestId('broadcast-report-close'));
    expect(onClose).toHaveBeenCalled();
  });
});
