import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { BuilderWorkspace } from './BuilderWorkspace.tsx';

vi.mock('@/shared/hooks/useMediaQuery/index.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useMediaQuery: () => false,
}));

describe('BuilderWorkspace', () => {
  it('switches between Edit and Preview on a phone', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <BuilderWorkspace
          bodyRef={{ current: null }}
          handle="studio"
          surface="src"
          onSurface={vi.fn()}
          dryRun={{ stage: null, playing: false, play: vi.fn(), stop: vi.fn() }}
        >
          <p>timeline</p>
        </BuilderWorkspace>
      </BuilderTestForm>,
    );
    expect(screen.queryByTestId('builder-dryrun')).not.toBeInTheDocument();
    fireEvent.click(await screen.findByTestId('builder-tab-preview'));
    expect(await screen.findByTestId('builder-dryrun')).toBeInTheDocument();
  });
});
