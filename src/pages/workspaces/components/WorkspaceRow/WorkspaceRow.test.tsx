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
  paused: false,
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

  // #77: a paused team is tagged in the list, so opening it is no surprise.
  it('tags a paused team "Paused" on a pill — and no other team', async () => {
    const { unmount } = renderWithProviders(
      <ul>
        <WorkspaceRow
          workspace={workspace}
          index={0}
          isActive={false}
          defaultChoice={null}
        />
      </ul>,
    );
    await screen.findByTestId('organization-picker-option-studio');
    expect(
      screen.queryByTestId('organization-picker-paused-studio'),
    ).not.toBeInTheDocument();
    unmount();

    renderWithProviders(
      <ul>
        <WorkspaceRow
          workspace={{ ...workspace, paused: true }}
          index={0}
          isActive={false}
          defaultChoice={null}
        />
      </ul>,
    );
    const pill = await screen.findByTestId('organization-picker-paused-studio');
    expect(pill).toHaveTextContent('Paused');
    expect(pill).toHaveAttribute('data-slot', 'pill');
    expect(screen.getByTestId('organization-picker-option-studio')).toContainElement(
      pill,
    );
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
