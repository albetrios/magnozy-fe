import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { RefCodeSection } from './RefCodeSection.tsx';

describe('RefCodeSection', () => {
  it('caps the code at 64 characters', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <RefCodeSection />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-ref-code')).toHaveAttribute(
      'maxLength',
      '64',
    );
  });
});
