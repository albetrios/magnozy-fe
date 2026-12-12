import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { HelloSection } from './HelloSection.tsx';

describe('HelloSection', () => {
  it('adds a link button with an address field', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { helloOn: true })}>
        <HelloSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-hello-add'));
    expect(await screen.findByTestId('builder-hello-url-1')).toBeInTheDocument();
  });
});
