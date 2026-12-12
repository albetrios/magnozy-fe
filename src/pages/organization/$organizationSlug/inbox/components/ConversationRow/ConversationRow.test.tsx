import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { conversationFixture } from '../../shared/inbox.fixtures.ts';
import { ConversationRow } from './ConversationRow.tsx';

describe('ConversationRow', () => {
  it('opens the conversation on click', async () => {
    const onOpen = vi.fn();
    const conversation = conversationFixture({ unread_count: 2 });
    renderWithProviders(
      <ConversationRow
        conversation={conversation}
        assignment="none"
        assigneeName={null}
        current={false}
        onOpen={onOpen}
      />,
    );
    fireEvent.click(await screen.findByTestId('inbox-convo-igc_1'));
    expect(onOpen).toHaveBeenCalledWith(conversation);
  });

  it('marks the current row and has no axe violations', async () => {
    const { container } = renderWithProviders(
      <ConversationRow
        conversation={conversationFixture()}
        assignment="me"
        assigneeName={null}
        current
        onOpen={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('inbox-convo-igc_1')).toHaveAttribute(
      'aria-current',
      'true',
    );
    // Named by its visible text (handle first, then preview and assignee) — WCAG 2.5.3.
    expect(screen.getByRole('button', { current: true })).toHaveAccessibleName(
      expect.stringMatching(/^@sunny.*hi.*You$/),
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
