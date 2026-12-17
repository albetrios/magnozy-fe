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
  followersCount: 0,
  messagesCount: 0,
  keywords: [],
  firstMessage: null,
  firstButtonTitle: null,
  messageCount: 0,
  postId: null,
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

  it('shows the followers the row says it gained', async () => {
    renderWithProviders(
      <AutomationRow
        row={{ ...row, followersCount: 19 }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText('+19')).toBeInTheDocument();
  });

  it('shows the keywords, first button and first message the row summary says', async () => {
    renderWithProviders(
      <AutomationRow
        row={{
          ...row,
          keywords: ['guide', 'price'],
          firstMessage: 'Here is the guide.',
          firstButtonTitle: 'Get the guide',
          messageCount: 3,
        }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText('“guide” or “price”')).toBeInTheDocument();
    expect(screen.getByText('Get the guide')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'First message: Here is the guide. (+2 more)',
      }),
    ).toBeInTheDocument();
  });

  it('says there is no message yet when the row has none', async () => {
    renderWithProviders(
      <AutomationRow row={row} index={0} swipe={false} {...handlers()} />,
    );
    expect(await screen.findByText('No message yet')).toBeInTheDocument();
  });

  it('names what starts an automation that reads no keywords', async () => {
    renderWithProviders(
      <AutomationRow
        row={{ ...row, triggerType: 'tag_added' }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText('Tag added')).toBeInTheDocument();
    expect(screen.queryByText('Their words')).not.toBeInTheDocument();
  });

  it("shows the post's picture in the tile when it listens to one post", async () => {
    const on = handlers();
    renderWithProviders(
      <AutomationRow
        row={{ ...row, postId: '17890001' }}
        picture="https://cdn.example/p.jpg"
        index={0}
        swipe={false}
        {...on}
      />,
    );
    expect(
      await screen.findByTestId(`automations-row-picture-${row.id}`),
    ).toHaveAttribute('src', 'https://cdn.example/p.jpg');
  });

  it('renders the swipe actions on narrow touch screens', async () => {
    renderWithProviders(<AutomationRow row={row} index={0} swipe {...handlers()} />);
    expect(await screen.findByTestId('automations-swipe-delete')).toBeInTheDocument();
  });
});
