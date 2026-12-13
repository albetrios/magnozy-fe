import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { WindowSection } from './WindowSection.tsx';

describe('WindowSection', () => {
  it('shows the date window and its rule', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <WindowSection now={Date.now()} />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-window-switch'));
    fireEvent.change(screen.getByTestId('builder-window-start'), {
      target: { value: '2030-01-02T10:00' },
    });
    expect(await screen.findByRole('status')).toBeInTheDocument();
  });
});
