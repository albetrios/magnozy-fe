import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { heroTextOf } from '../../onboarding-flow.ts';
import { WorkspaceStep } from './WorkspaceStep.tsx';

const connection = { channelAccountId: 'cha_1', handle: '@nora', count: 1 };

describe('WorkspaceStep', () => {
  it('draws the hero letters from the handle, the count, or the first name', () => {
    expect(heroTextOf(connection, 'Nora')).toBe('NO');
    expect(heroTextOf({ ...connection, count: 3 }, 'Nora')).toBe('+3');
    expect(heroTextOf(null, 'nora')).toBe('N');
  });

  it('renames on Enter and continues', async () => {
    const onRename = vi.fn();
    const onContinue = vi.fn();
    renderWithProviders(
      <WorkspaceStep
        name="Nora's workspace"
        connection={connection}
        firstName="Nora"
        joined={false}
        busy={false}
        onRename={onRename}
        onContinue={onContinue}
      />,
    );
    fireEvent.click(await screen.findByTestId('onboarding-workspace-rename'));
    const input = screen.getByTestId('onboarding-workspace-input');
    fireEvent.change(input, { target: { value: '  Studio  ' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onRename).toHaveBeenCalledWith('Studio');
    fireEvent.click(screen.getByTestId('onboarding-continue'));
    expect(onContinue).toHaveBeenCalled();
  });

  it('hides rename for a joined workspace', async () => {
    renderWithProviders(
      <WorkspaceStep
        name="Team"
        connection={null}
        firstName="Nora"
        joined
        busy={false}
        onRename={vi.fn()}
        onContinue={vi.fn()}
      />,
    );
    await screen.findByTestId('onboarding-continue');
    expect(screen.queryByTestId('onboarding-workspace-rename')).not.toBeInTheDocument();
  });
});
