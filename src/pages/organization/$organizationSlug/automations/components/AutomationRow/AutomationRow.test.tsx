import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { toggleActionOf } from '../../automations.model.ts';
import type { AutomationRow as Row } from '../../shared/automation-contracts.ts';
import { AutomationRow } from './AutomationRow.tsx';

const row: Row = {
  id: 'aut_1',
  name: 'Send the guide',
  status: 'live',
  triggerType: 'comment',
  answersAnything: false,
  health: 'healthy',
  stoppedReason: null,
  hasWindow: false,
  runsStarted: 642,
  tappedPercent: 51,
  lastTriggeredAt: null,
  updatedAt: '2026-12-01T00:00:00Z',
  createdAt: '2026-12-01T00:00:00Z',
};

const handlers = () => ({
  onOpen: vi.fn(),
  onToggle: vi.fn(),
  onDuplicate: vi.fn(),
  onDelete: vi.fn(),
});

describe('AutomationRow', () => {
  it('maps the status to its live action', () => {
    expect(toggleActionOf({ status: 'live' })).toBe('pause');
    expect(toggleActionOf({ status: 'paused' })).toBe('resume');
    expect(toggleActionOf({ status: 'draft' })).toBe('goLive');
  });

  it('opens the builder from the row button', async () => {
    const on = handlers();
    renderWithProviders(<AutomationRow row={row} index={0} swipe={false} {...on} />);
    // The row also carries "More actions for Send the guide" — name the open button exactly.
    fireEvent.click(
      await screen.findByRole('button', { name: /^edit automation: send the guide$/i }),
    );
    expect(on.onOpen).toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: /^more actions for send the guide$/i }),
    ).toBeInTheDocument();
  });

  it('renders the swipe actions on narrow touch screens', async () => {
    renderWithProviders(<AutomationRow row={row} index={0} swipe {...handlers()} />);
    expect(await screen.findByTestId('automations-swipe-delete')).toBeInTheDocument();
  });
});
