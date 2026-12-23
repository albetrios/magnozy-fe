import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { PhonePreview } from './PhonePreview.tsx';

const idle = { stage: null, playing: false, play: vi.fn(), stop: vi.fn() };

describe('PhonePreview', () => {
  it('shows the comment and the public reply on the post', async () => {
    renderWithProviders(
      <BuilderTestForm
        values={testValues('comment', {
          keywords: ['guide'],
          answersAnything: false,
          publicReplyOn: true,
        })}
      >
        <PhonePreview handle="studio" surface="src" onSurface={vi.fn()} dryRun={idle} />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-preview-comment')).toHaveTextContent(
      'guide',
    );
    expect(screen.getByTestId('builder-preview-public-reply')).toBeInTheDocument();
  });

  it.each([
    [false, 'studio Thanks Sunny, check your DMs'],
    [true, 'studio @sunny.reads Thanks Sunny, check your DMs'],
  ])('shows the public reply as sent, @mention %s (bug 11)', async (mentionOn, shown) => {
    renderWithProviders(
      <BuilderTestForm
        values={testValues('comment', {
          publicReplyOn: true,
          publicReplies: ['Thanks {name}, check your DMs'],
          mentionOn,
        })}
      >
        <PhonePreview handle="studio" surface="src" onSurface={vi.fn()} dryRun={idle} />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-preview-public-reply')).toHaveTextContent(
      shown,
    );
  });

  it('offers no source tab on DM triggers and plays on demand', async () => {
    const play = vi.fn();
    renderWithProviders(
      <BuilderTestForm values={testValues('dm_keyword')}>
        <PhonePreview
          handle="studio"
          surface="dm"
          onSurface={vi.fn()}
          dryRun={{ ...idle, play }}
        />
      </BuilderTestForm>,
    );
    expect(screen.queryByTestId('builder-preview-tab-src')).not.toBeInTheDocument();
    fireEvent.click(await screen.findByTestId('builder-dryrun'));
    expect(play).toHaveBeenCalled();
  });

  it('shows no public reply on a start that posts none, though it is on (#37)', async () => {
    renderWithProviders(
      <BuilderTestForm
        values={testValues('live_comment', { publicReplyOn: true, publicReplies: ['a'] })}
      >
        <PhonePreview handle="studio" surface="src" onSurface={vi.fn()} dryRun={idle} />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-preview-comment')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-preview-public-reply')).not.toBeInTheDocument();
  });

  it.each(['from_post', 'any_live', 'next_live'] as const)(
    'does not say "Any post" for a stored %s target (#17)',
    async (targetScope) => {
      renderWithProviders(
        <BuilderTestForm values={testValues('comment', { targetScope })}>
          <PhonePreview handle="studio" surface="src" onSurface={vi.fn()} dryRun={idle} />
        </BuilderTestForm>,
      );
      expect(await screen.findByTestId('builder-preview-comment')).toBeInTheDocument();
      expect(screen.queryByText('Any post or reel')).not.toBeInTheDocument();
    },
  );
});
