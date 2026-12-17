import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { CollectSection } from './CollectSection.tsx';

describe('CollectSection', () => {
  it('shows the phone wordings once phone is on', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { phoneOn: false })}>
        <CollectSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-phone-switch'));
    expect(await screen.findByTestId('builder-phone-wordings')).toBeInTheDocument();
  });

  it('draws email and phone as two option cards, as in the prototype', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { emailOn: true, phoneOn: false })}>
        <CollectSection />
      </BuilderTestForm>,
    );
    expect(
      await screen.findByRole('region', { name: 'Ask for their email' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Ask for their phone number' }),
    ).toHaveAttribute('data-testid', 'builder-section-collect-phone');
    expect(screen.getByTestId('builder-email-wordings')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-phone-wordings')).not.toBeInTheDocument();
  });
});
