import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { TriggerSection } from './TriggerSection.tsx';

describe('TriggerSection', () => {
  it('opens the start picker in switch mode', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <TriggerSection handle="nora" />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-trigger-change'));
    expect(await screen.findByTestId('new-automation-sheet')).toBeInTheDocument();
  });
});
