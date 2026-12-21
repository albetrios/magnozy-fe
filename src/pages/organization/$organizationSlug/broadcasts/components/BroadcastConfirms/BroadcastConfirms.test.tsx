import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { broadcastFixture } from '../../shared/broadcasts.fixtures.ts';
import { BroadcastConfirms } from './BroadcastConfirms.tsx';

describe('BroadcastConfirms', () => {
  it('deletes the draft it was opened for', async () => {
    const onDelete = vi.fn(async () => undefined);
    const draft = broadcastFixture();
    render(
      <BroadcastConfirms
        cancelling={null}
        onCancellingChange={vi.fn()}
        onCancel={vi.fn()}
        deleting={draft}
        onDeletingChange={vi.fn()}
        onDelete={onDelete}
      />,
    );
    expect(screen.getByTestId('broadcasts-delete-dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('confirm-accept'));
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(draft));
  });

  it.each([
    ['sending', 'People who already got it keep it. Nobody else gets it.'],
    ['waiting_for_chats', 'People who already got it keep it. Nobody else gets it.'],
    ['scheduled', "It won't go out. You can't restart a cancelled broadcast."],
  ] as const)('says what cancelling a %s broadcast does', (status, body) => {
    render(
      <BroadcastConfirms
        cancelling={broadcastFixture({ status })}
        onCancellingChange={vi.fn()}
        onCancel={vi.fn()}
        deleting={null}
        onDeletingChange={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByTestId('broadcasts-cancel-dialog')).toHaveTextContent(body);
  });
});
