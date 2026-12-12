import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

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

  it('hides the words when answering anything', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-anything'));
    expect(screen.queryByTestId('builder-keywords')).not.toBeInTheDocument();
  });
});
