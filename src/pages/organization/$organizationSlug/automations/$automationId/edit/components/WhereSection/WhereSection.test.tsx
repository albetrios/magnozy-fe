import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { WhereSection } from './WhereSection.tsx';

describe('WhereSection', () => {
  it('asks for the post when One post is picked', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <WhereSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-scope-specific'));
    expect(await screen.findByTestId('builder-post-id')).toBeInTheDocument();
  });

  it('asks for the start and end with date-and-time pickers for Between', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <WhereSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-scope-between'));
    expect(await screen.findByTestId('builder-target-starts-date')).toBeInTheDocument();
    expect(screen.getByTestId('builder-target-ends-date')).toBeInTheDocument();
    expect(screen.getByTestId('builder-target-starts-time')).toBeDisabled();
  });
});
