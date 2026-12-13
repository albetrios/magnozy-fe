import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { suggestionsFor } from './keyword-suggestions.ts';
import { KeywordsSection } from './KeywordsSection.tsx';

describe('KeywordsSection', () => {
  it('suggests words per family', () => {
    expect(suggestionsFor('dms')).toContain('pricing');
    expect(suggestionsFor('live')).toContain('link');
  });

  it('adds a suggestion and marks it used', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Add link' }));
    expect(
      await screen.findByRole('button', { name: 'Already added: link' }),
    ).toBeDisabled();
  });

  it('shows the words alone, without the answer-anything switch', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-keywords')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-anything')).not.toBeInTheDocument();
  });

  it('lets an answer-anything automation switch back to words', async () => {
    renderWithProviders(
      <BuilderTestForm values={{ ...testValues(), answersAnything: true }}>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    expect(screen.queryByTestId('builder-keywords')).not.toBeInTheDocument();
    fireEvent.click(await screen.findByTestId('builder-anything'));
    expect(await screen.findByTestId('builder-keywords')).toBeInTheDocument();
  });
});
