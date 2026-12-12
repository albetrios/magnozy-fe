import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ControlRail, type ControlRailProps } from './ControlRail.tsx';

const props = (over: Partial<ControlRailProps> = {}): ControlRailProps => ({
  status: undefined,
  health: undefined,
  sort: 'newest',
  query: '',
  counts: { all: 3, live: 1, paused: 1, draft: 1, stopped: 0 },
  hasProblems: false,
  canCreate: true,
  onStatus: vi.fn(),
  onHealth: vi.fn(),
  onSort: vi.fn(),
  onQuery: vi.fn(),
  onNew: vi.fn(),
  ...over,
});

describe('ControlRail', () => {
  it('types into the search', async () => {
    const p = props();
    renderWithProviders(<ControlRail {...p} />);
    fireEvent.change(await screen.findByTestId('automations-search'), {
      target: { value: 'link' },
    });
    expect(p.onQuery).toHaveBeenCalledWith('link');
  });

  it('changes the sort', async () => {
    const p = props();
    renderWithProviders(<ControlRail {...p} />);
    fireEvent.change(await screen.findByTestId('automations-sort'), {
      target: { value: 'name' },
    });
    expect(p.onSort).toHaveBeenCalledWith('name');
  });

  it('clears the status filter', async () => {
    const p = props({ status: 'live' });
    renderWithProviders(<ControlRail {...p} />);
    fireEvent.click(await screen.findByTestId('automations-status-clear'));
    expect(p.onStatus).toHaveBeenCalledWith(undefined);
  });

  it('hides New automation from viewers', () => {
    renderWithProviders(<ControlRail {...props({ canCreate: false })} />);
    expect(screen.queryByTestId('automations-new')).not.toBeInTheDocument();
  });
});
