import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const { selectOrg } = vi.hoisted(() => ({ selectOrg: vi.fn() }));
const ACME = { id: 'org_a', name: 'Acme', slug: 'acme', type: 'TEAM' };
const BETA = { id: 'org_b', name: 'Beta', slug: 'beta', type: 'TEAM' };

vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({ data: { activeOrganization: ACME } }),
}));
vi.mock('@/shared/tenancy/my-organization-summaries.ts', () => ({
  useMyOrganizationSummaries: () => ({ data: [ACME, BETA] }),
}));
vi.mock('@/shared/tenancy/my-invitations.ts', () => ({
  useMyInvitations: () => ({ data: [] }),
}));
vi.mock('@/shared/components/OrganizationSwitcher/index.ts', () => ({
  useOrganizationSwitch: () => ({ switchingId: null, selectOrg }),
}));
vi.mock('@/shared/tenancy/deployment-mode.ts', () => ({
  shouldShowOrganizationSwitcher: () => true,
}));

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { IdentityMenu } from './IdentityMenu.tsx';

describe('IdentityMenu (launch §3.2)', () => {
  it('shows the workspace and switches to another', async () => {
    const user = userEvent.setup();
    renderWithProviders(<IdentityMenu />);
    const trigger = await screen.findByTestId('identity-button');
    expect(trigger).toHaveTextContent('Acme');
    await user.click(trigger);
    expect(screen.getByTestId('identity-workspace-acme')).toHaveAttribute(
      'aria-current',
      'true',
    );
    await user.click(screen.getByTestId('identity-workspace-beta'));
    expect(selectOrg).toHaveBeenCalledWith(BETA);
  });

  it('shows the account with "@handle · workspace" once accounts are passed', async () => {
    renderWithProviders(
      <IdentityMenu
        accounts={[{ id: 'ig_a', name: 'Nora Bakes', handle: 'norabakes' }]}
      />,
    );
    expect(await screen.findByText('@norabakes · Acme')).toBeInTheDocument();
  });
});
