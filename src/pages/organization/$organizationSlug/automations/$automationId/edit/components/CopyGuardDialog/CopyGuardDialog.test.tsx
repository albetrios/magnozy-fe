import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { CopyGuardDialog } from './CopyGuardDialog.tsx';

describe('CopyGuardDialog', () => {
  it('keeps or discards the copy', async () => {
    const onKeep = vi.fn();
    const onDiscard = vi.fn();
    renderWithProviders(
      <CopyGuardDialog
        open
        name="Guide (copy)"
        onCancel={vi.fn()}
        onKeep={onKeep}
        onDiscard={onDiscard}
      />,
    );
    fireEvent.click(await screen.findByTestId('builder-copy-keep'));
    fireEvent.click(screen.getByTestId('builder-copy-discard'));
    expect(onKeep).toHaveBeenCalled();
    expect(onDiscard).toHaveBeenCalled();
  });
});
