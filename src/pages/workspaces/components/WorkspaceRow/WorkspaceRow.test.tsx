import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { WorkspaceCard } from '../../workspaces.contracts.ts';
import { WorkspaceRow } from './WorkspaceRow.tsx';

const workspace: WorkspaceCard = {
  id: 'org_1',
  name: 'Studio Collective',
  slug: 'studio',
  logoColor: 'peach',
  roleName: 'Editor',
  liveAutomations: 12,
};

describe('WorkspaceRow', () => {
  it('shows the initials, name, live automations and role', async () => {
    renderWithProviders(
      <ul>
        <WorkspaceRow
          workspace={workspace}
          index={0}
          isActive={false}
          defaultChoice={null}
        />
      </ul>,
    );
    const link = await screen.findByTestId('organization-picker-option-studio');
    expect(link).toHaveTextContent('SC');
    expect(link).toHaveTextContent('Studio Collective');
    expect(link).toHaveTextContent('12 live automations');
    expect(link).toHaveTextContent('Editor');
  });

  it('says one live automation in the singular', async () => {
    renderWithProviders(
      <ul>
        <WorkspaceRow
          workspace={{ ...workspace, liveAutomations: 1 }}
          index={1}
          isActive
          defaultChoice={null}
        />
      </ul>,
    );
    const link = await screen.findByTestId('organization-picker-option-studio');
    expect(link).toHaveTextContent('1 live automation');
    expect(link).toHaveAttribute('aria-current', 'true');
  });

  it('pins the workspace with its star', async () => {
    const choose = vi.fn();
    renderWithProviders(
      <ul>
        <WorkspaceRow
          workspace={workspace}
          index={0}
          isActive={false}
          defaultChoice={{ pinnedId: null, choose }}
        />
      </ul>,
    );
    await userEvent.click(
      await screen.findByTestId('organization-picker-default-studio'),
    );
    expect(choose).toHaveBeenCalledWith('org_1');
  });
});
