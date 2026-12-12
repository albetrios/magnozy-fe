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
    fireEvent.click(screen.getByTestId('confirm-dialog-accept'));
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(draft));
  });
});
