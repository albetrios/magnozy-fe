import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { STATUS_MOODS } from './status-moods.ts';
import { StatusAction, StatusLayout, StatusMood } from './StatusLayout.tsx';

describe('StatusMood', () => {
  it.each([
    ['notFound', '404', 'Page not found'],
    ['noAccess', '403', "You don't have access"],
    ['error', '500', 'Something went wrong'],
    ['paused', 'II', 'This workspace is paused'],
  ] as const)('%s: ghost %s and the md title as the focused h1', (mood, ghost, title) => {
    render(<StatusMood mood={mood} testId="mood" />);
    expect(screen.getByTestId('mood')).toHaveAttribute('data-mood', mood);
    expect(screen.getByText(ghost)).toHaveAttribute('aria-hidden', 'true');
    const heading = screen.getByRole('heading', { level: 1, name: title });
    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(heading).toHaveFocus();
    expect(screen.getByText('You asked')).toBeInTheDocument();
    expect(screen.getByText('magnozy replies')).toBeInTheDocument();
  });

  it('each mood has its pastel', () => {
    expect(STATUS_MOODS.notFound.tone).toContain('bg-tone-lavender');
    expect(STATUS_MOODS.noAccess.tone).toContain('bg-tone-butter');
    expect(STATUS_MOODS.error.tone).toContain('bg-tone-blush');
    expect(STATUS_MOODS.paused.tone).toContain('bg-tone-mint');
  });

  it('lays the actions out right-aligned and wrapping', () => {
    render(<StatusMood mood="error" actions={<StatusAction>Reload</StatusAction>} />);
    const button = screen.getByRole('button', { name: 'Reload' });
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button.parentElement).toHaveClass('flex-wrap', 'justify-end');
  });
});

describe('StatusLayout', () => {
  it('is a full-bleed canvas over everything, with the logo', async () => {
    const { container } = render(
      <StatusLayout testId="status" controls={<span>controls</span>}>
        <StatusMood mood="notFound" />
      </StatusLayout>,
    );
    expect(screen.getByTestId('status')).toHaveClass('fixed', 'inset-0', 'bg-app-glows');
    expect(screen.getByTestId('brand-logo')).toBeInTheDocument();
    expect(screen.getByText('controls')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
