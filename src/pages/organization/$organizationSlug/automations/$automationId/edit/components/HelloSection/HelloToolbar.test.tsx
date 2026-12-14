import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { HelloToolbar } from './HelloToolbar.tsx';

describe('HelloToolbar', () => {
  it('adds their name to the message', async () => {
    const onText = vi.fn();
    renderWithProviders(
      <BuilderTestForm>
        <HelloToolbar text="Hi there" onText={onText} />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-hello-add-name'));
    expect(onText).toHaveBeenCalledWith(expect.stringContaining('{name}'));
  });

  it('does not add the name twice', async () => {
    const onText = vi.fn();
    renderWithProviders(
      <BuilderTestForm>
        <HelloToolbar text="Hi {name}" onText={onText} />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-hello-add-name'));
    expect(onText).not.toHaveBeenCalled();
  });
});
