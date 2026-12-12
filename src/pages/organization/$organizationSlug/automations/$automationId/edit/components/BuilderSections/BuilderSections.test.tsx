import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderSections } from './BuilderSections.tsx';
import { BuilderTestForm } from './BuilderTestForm.tsx';

describe('BuilderSections', () => {
  it('renders the trigger card and one section per step', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <BuilderSections steps={['keywords', 'messages']} handle="studio" now={0} />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-section-trigger')).toBeInTheDocument();
    expect(screen.getByTestId('builder-section-keywords')).toBeInTheDocument();
    expect(screen.getByTestId('builder-section-messages')).toBeInTheDocument();
  });
});
