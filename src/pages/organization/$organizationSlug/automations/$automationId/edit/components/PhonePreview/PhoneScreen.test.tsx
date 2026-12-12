import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { PhoneScreen } from './PhoneScreen.tsx';
import { revealOf } from './preview-bubbles.ts';

describe('PhoneScreen', () => {
  it('reveals parts frame by frame', () => {
    expect(revealOf('post').comment).toBe(false);
    expect(revealOf('notification').thread).toBe(false);
    expect(revealOf('complete')).toMatchObject({ thread: true, done: true });
    expect(revealOf(null)).toMatchObject({ comment: true, thread: true, done: false });
  });

  it('shows the closing note on the last frame', async () => {
    renderWithProviders(
      <PhoneScreen
        screen="dm"
        kind="post"
        values={testValues('comment')}
        handle="studio"
        stage="complete"
      />,
    );
    expect(await screen.findByTestId('builder-preview-done')).toBeInTheDocument();
  });
});
