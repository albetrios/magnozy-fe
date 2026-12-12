import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Clock } from '@/shared/icons/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { NoticePill } from './NoticePill.tsx';

describe('NoticePill', () => {
  it('is a status pill on the night surface with a title, a sub line and its action', async () => {
    renderWithProviders(
      <NoticePill
        icon={Clock}
        tone="mint"
        title="Being set up"
        sub="Soon"
        index={1}
        testId="notice"
        action={<button type="button">Go</button>}
      />,
    );
    const pill = await screen.findByTestId('notice');
    expect(pill.tagName).toBe('OUTPUT');
    expect(pill).toHaveAttribute('data-slot', 'notice-pill');
    expect(pill).toHaveClass('bg-night');
    expect(pill).toHaveClass('[animation-delay:70ms]');
    expect(pill).toHaveTextContent('Being set up');
    expect(pill).toHaveTextContent('Soon');
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument();
  });
});
