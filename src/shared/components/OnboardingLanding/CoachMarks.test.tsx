import { fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { CoachMarks } from './CoachMarks.tsx';

function target(id: string) {
  const button = document.createElement('button');
  button.dataset.testid = id;
  button.getClientRects = () => [{}] as unknown as DOMRectList;
  document.body.append(button);
  return button;
}

describe('CoachMarks', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('walks the tips whose targets exist and ends on Got it', async () => {
    const identity = target('identity-button');
    target('user-menu-trigger');
    const onEnd = vi.fn();
    renderWithProviders(<CoachMarks onEnd={onEnd} />);
    expect(await screen.findByText('Tip 1 of 4')).toBeInTheDocument();
    expect(identity).toHaveAttribute('data-coach-target');
    expect(screen.getByTestId('coach-mark-next')).toHaveFocus();
    fireEvent.click(screen.getByTestId('coach-mark-next'));
    expect(await screen.findByText('Tip 4 of 4')).toBeInTheDocument();
    expect(identity).not.toHaveAttribute('data-coach-target');
    expect(screen.getByTestId('coach-mark-next')).toHaveTextContent('Got it');
    fireEvent.click(screen.getByTestId('coach-mark-next'));
    expect(onEnd).toHaveBeenCalled();
  });

  it('ends on Esc', async () => {
    target('identity-button');
    const onEnd = vi.fn();
    renderWithProviders(<CoachMarks onEnd={onEnd} />);
    await screen.findByTestId('coach-mark');
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    expect(onEnd).toHaveBeenCalled();
  });

  it('ends at once when no target is on screen', () => {
    const onEnd = vi.fn();
    renderWithProviders(<CoachMarks onEnd={onEnd} />);
    expect(onEnd).toHaveBeenCalled();
  });
});
