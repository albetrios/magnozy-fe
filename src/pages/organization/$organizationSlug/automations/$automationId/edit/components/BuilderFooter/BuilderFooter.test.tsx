import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderFooter } from './BuilderFooter.tsx';
import { statusHintKey } from './footer-hint.ts';

describe('BuilderFooter', () => {
  it('hints by status', () => {
    expect(statusHintKey('live')).toBe('footer.hintLive');
    expect(statusHintKey('draft')).toBe('footer.hintDraft');
  });

  it('saves', async () => {
    const onSave = vi.fn();
    renderWithProviders(
      <BuilderFooter
        status="draft"
        issue={null}
        saving={false}
        canWrite
        onClose={vi.fn()}
        onSave={onSave}
      />,
    );
    fireEvent.click(await screen.findByTestId('builder-save'));
    expect(onSave).toHaveBeenCalled();
  });

  it('shows the first problem', async () => {
    renderWithProviders(
      <BuilderFooter
        status="draft"
        issue="Add at least one keyword"
        saving={false}
        canWrite
        onClose={vi.fn()}
        onSave={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('builder-hint')).toHaveTextContent(
      'Add at least one keyword',
    );
  });

  it('hides Save from viewers', () => {
    renderWithProviders(
      <BuilderFooter
        status="live"
        issue={null}
        saving={false}
        canWrite={false}
        onClose={vi.fn()}
        onSave={vi.fn()}
      />,
    );
    expect(screen.queryByTestId('builder-save')).not.toBeInTheDocument();
  });
});
