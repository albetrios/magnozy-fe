import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { StorySection } from './StorySection.tsx';

describe('StorySection', () => {
  it('asks for the story when one is picked', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('story_reply')}>
        <StorySection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-story-specific'));
    expect(await screen.findByTestId('builder-story-id')).toBeInTheDocument();
  });

  it('says under the box what a pasted link is not (#20)', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('story_reply', { targetScope: 'specific' })}>
        <StorySection />
      </BuilderTestForm>,
    );
    const box = await screen.findByTestId('builder-story-id');
    fireEvent.change(box, { target: { value: 'instagram.com/stories/me/1789' } });
    expect(await screen.findByTestId('builder-story-id-error')).toHaveTextContent(
      'A story ID is only numbers. Paste the ID, not the link.',
    );
    fireEvent.change(box, { target: { value: '1789 ' } });
    expect(screen.queryByTestId('builder-story-id-error')).not.toBeInTheDocument();
  });

  it('does not say "any story" for stories between two dates (#17)', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('story_reply', { targetScope: 'between' })}>
        <StorySection />
      </BuilderTestForm>,
    );
    for (const tile of await screen.findAllByRole('radio')) {
      expect(tile).not.toBeChecked();
    }
  });
});
