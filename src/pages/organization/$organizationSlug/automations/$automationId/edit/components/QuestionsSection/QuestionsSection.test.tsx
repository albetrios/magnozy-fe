import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { QuestionsSection } from './QuestionsSection.tsx';

describe('QuestionsSection', () => {
  it('shows the seeded questions', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { starterQuestions: ['Prices?'] })}>
        <QuestionsSection />
      </BuilderTestForm>,
    );
    expect(await screen.findByText('Prices?')).toBeInTheDocument();
  });
});
