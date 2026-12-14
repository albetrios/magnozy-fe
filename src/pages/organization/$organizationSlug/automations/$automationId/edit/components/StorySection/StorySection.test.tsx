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
});
