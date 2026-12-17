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

describe('PhoneScreen chrome', () => {
  it('draws the full inbox with the new row on top', async () => {
    renderWithProviders(
      <PhoneScreen
        screen="inbox"
        kind={null}
        values={testValues('dm_keyword')}
        handle="studio"
        stage={null}
      />,
    );
    expect(await screen.findByTestId('builder-preview-inbox-row')).toBeInTheDocument();
    expect(screen.getByText('mila.makes')).toBeInTheDocument();
    expect(screen.getByText('Requests')).toBeInTheDocument();
  });

  it('draws the DM thread chrome with the context line and the composer', async () => {
    renderWithProviders(
      <PhoneScreen
        screen="dm"
        kind="post"
        values={{ ...testValues('comment'), tags: ['vip'] }}
        handle="studio"
        stage={null}
      />,
    );
    expect(await screen.findByText('Active now')).toBeInTheDocument();
    expect(screen.getByText('Commented on your post')).toBeInTheDocument();
    expect(screen.getByText('Message…')).toBeInTheDocument();
  });

  it.each(['hello', 'messages', 'tags'] as const)(
    'marks the %s part of the DM thread while that section is in view',
    async (step) => {
      const { container } = renderWithProviders(
        <PhoneScreen
          screen="dm"
          kind="post"
          values={{ ...testValues('comment', { helloOn: true }), tags: ['vip'] }}
          handle="studio"
          stage={null}
          focus={step}
        />,
      );
      await screen.findByText('Active now');
      const marked = container.querySelectorAll('[data-current]');
      expect(marked.length).toBeGreaterThan(0);
      for (const part of marked) expect(part).toHaveAttribute('data-part', step);
    },
  );
});
