import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { TriggerSection } from './TriggerSection.tsx';

describe('TriggerSection', () => {
  it('shows the date window and its rule', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <TriggerSection handle="nora" now={Date.now()} />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-window-switch'));
    fireEvent.change(screen.getByTestId('builder-window-start'), {
      target: { value: '2030-01-02T10:00' },
    });
    expect(await screen.findByRole('status')).toBeInTheDocument();
  });

  it('opens the start picker in switch mode', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <TriggerSection handle="nora" now={Date.now()} />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-trigger-change'));
    expect(await screen.findByTestId('new-automation-sheet')).toBeInTheDocument();
  });
});
