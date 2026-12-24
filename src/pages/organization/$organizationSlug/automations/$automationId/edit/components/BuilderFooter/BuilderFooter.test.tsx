import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderFooter } from './BuilderFooter.tsx';
import { footerHintKey, statusHintKey } from './footer-hint.ts';

describe('BuilderFooter', () => {
  it('hints by status', () => {
    expect(statusHintKey('live')).toBe('footer.hintLive');
    expect(statusHintKey('draft')).toBe('footer.hintDraft');
    for (const heldBack of ['accountPaused', 'datesEnded', 'notStarted'] as const)
      expect(statusHintKey(heldBack)).toBe('footer.hintNotAnswering');
  });

  it('asks for a name before anything else, and says nothing to Viewers', () => {
    const base = {
      canWrite: true,
      nameMissing: true,
      hasIssue: true,
      status: 'draft' as const,
    };
    expect(footerHintKey(base)).toBe('toast.needName');
    expect(footerHintKey({ ...base, nameMissing: false })).toBeNull();
    expect(footerHintKey({ ...base, nameMissing: false, hasIssue: false })).toBe(
      'footer.hintDraft',
    );
    expect(footerHintKey({ ...base, canWrite: false })).toBeNull();
  });

  it('says Stopped, not Live, for a stopped automation, and keeps Save changes (#25)', async () => {
    renderWithProviders(
      <BuilderFooter
        status="live"
        shownStatus="stopped"
        issue={null}
        saving={false}
        canWrite
        onClose={vi.fn()}
        onSave={vi.fn()}
        onGoLive={vi.fn()}
      />,
    );
    const hint = await screen.findByTestId('builder-hint');
    expect(hint).toHaveTextContent('Stopped. Save to apply your changes.');
    expect(hint).toHaveClass('text-destructive');
    expect(screen.getByTestId('builder-save')).toHaveTextContent('Save changes');
    expect(screen.queryByTestId('builder-golive-footer')).not.toBeInTheDocument();
  });

  it('saves', async () => {
    const onSave = vi.fn();
    renderWithProviders(
      <BuilderFooter
        status="draft"
        shownStatus="draft"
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
        shownStatus="draft"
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
        shownStatus="live"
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
