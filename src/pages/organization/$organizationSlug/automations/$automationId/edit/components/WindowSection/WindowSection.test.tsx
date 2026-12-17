import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { WindowSection } from './WindowSection.tsx';

describe('WindowSection', () => {
  it('shows the date window with themed pickers and its rule', async () => {
    renderWithProviders(
      <BuilderTestForm
        values={{ ...testValues(), windowStart: '2030-01-02T10:00', windowEnd: '' }}
      >
        <WindowSection now={Date.now()} />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-window-switch'));
    expect(screen.getByTestId('builder-window-start-date')).toBeInTheDocument();
    expect(screen.getByTestId('builder-window-end-time')).toBeInTheDocument();
    expect(document.querySelector('input[type="datetime-local"]')).toBeNull();
    expect(await screen.findByRole('status')).toBeInTheDocument();
  });
});
