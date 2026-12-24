import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { selectOrg, orgs, can } = vi.hoisted(() => ({
  selectOrg: vi.fn(),
  orgs: { list: [] as unknown[] },
  can: { value: true },
}));
const ACME = { id: 'org_a', name: 'Acme', slug: 'acme', type: 'TEAM' };
const BETA = { id: 'org_b', name: 'Beta', slug: 'beta', type: 'TEAM' };

vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({
    data: { activeOrganization: ACME, myRoles: [{ id: 'rol_o', name: 'Owner' }] },
  }),
}));
vi.mock(
  '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/useSettingsEntitlements.ts',
  () => ({
    useSettingsEntitlements: () => ({ data: { plan: { id: 'p', name: 'Free' } } }),
  }),
);
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => can.value }));
vi.mock('@/shared/tenancy/my-organization-summaries.ts', () => ({
  useMyOrganizationSummaries: () => ({ data: orgs.list }),
}));
vi.mock('@/shared/tenancy/my-invitations.ts', () => ({
  useMyInvitations: () => ({ data: [] }),
}));
vi.mock('@/shared/components/OrganizationSwitcher/index.ts', () => ({
  useOrganizationSwitch: () => ({ switchingId: null, selectOrg }),
}));
vi.mock('@/shared/layouts/AppLayout/components/PlanCard/index.ts', () => ({
  PlanCard: () => null,
}));
vi.mock('@/shared/tenancy/deployment-mode.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  shouldShowOrganizationSwitcher: () => true,
}));

import { useChannelAccountStore } from '@/shared/store/useChannelAccountStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { IdentityMenu } from './IdentityMenu.tsx';

beforeEach(() => {
  orgs.list = [ACME, BETA];
  can.value = true;
});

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
    expect(await screen.findByTestId('identity-button')).toHaveTextContent(
      '@norabakes · Acme',
    );
    // Named by what it shows, then what it does (WCAG 2.5.3) — no aria-label over it.
    const trigger = screen.getByTestId('identity-button');
    expect(trigger).not.toHaveAttribute('aria-label');
    expect(trigger).toHaveAccessibleName(
      /^Nora Bakes\s*@norabakes\s*· Acme\s*· switch workspace or account$/,
    );
  });

  it('lists the accounts, marks the current one and picks another for this device', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <IdentityMenu
        accounts={[
          { id: 'cha_a', name: 'norabakes', handle: 'norabakes' },
          { id: 'cha_b', name: 'norastudio', handle: 'norastudio', needsReconnect: true },
        ]}
        currentAccountId="cha_a"
      />,
    );
    await user.click(await screen.findByTestId('identity-button'));
    expect(screen.getByTestId('identity-account-cha_a')).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByTestId('identity-account-cha_b')).toHaveTextContent(
      'Needs reconnecting',
    );
    await user.click(screen.getByTestId('identity-account-cha_b'));
    expect(useChannelAccountStore.getState().accountIdByOrganization.org_a).toBe('cha_b');
  });

  it('shows a paused account as Paused, never as a live one (AU-S1)', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <IdentityMenu
        accounts={[
          { id: 'cha_a', name: 'norabakes', handle: 'norabakes', isPaused: true },
          { id: 'cha_b', name: 'norastudio', handle: 'norastudio', isPaused: false },
        ]}
        currentAccountId="cha_a"
      />,
    );
    await user.click(await screen.findByTestId('identity-button'));
    const paused = screen.getByTestId('identity-account-cha_a');
    expect(paused).toHaveTextContent('Paused');
    expect(paused).not.toHaveTextContent('Connected');
    expect(paused.querySelector('.bg-success')).toBeNull();
    const working = screen.getByTestId('identity-account-cha_b');
    expect(working).toHaveTextContent('Connected');
    expect(working.querySelector('.bg-success')).not.toBeNull();
  });

  it('heads the menu with the workspace, "Role · Plan" and Current in multi-workspace mode', async () => {
    const user = userEvent.setup();
    renderWithProviders(<IdentityMenu />);
    await user.click(await screen.findByTestId('identity-button'));
    const head = screen.getByTestId('identity-workspace-acme');
    expect(head).toHaveTextContent('Owner · Free');
    expect(head).toHaveTextContent('Current');
    expect(screen.getByText('Workspaces')).toBeInTheDocument();
    expect(screen.getByTestId('identity-create-workspace')).toHaveTextContent(
      'Create workspace',
    );
  });

  it('with one workspace: no group label, no workspace on the line, "Create another workspace"', async () => {
    orgs.list = [ACME];
    const user = userEvent.setup();
    renderWithProviders(
      <IdentityMenu
        accounts={[{ id: 'ig_a', name: 'norabakes', handle: 'norabakes' }]}
      />,
    );
    const trigger = await screen.findByTestId('identity-button');
    expect(trigger).not.toHaveTextContent('Acme');
    await user.click(trigger);
    expect(screen.queryByText('Workspaces')).toBeNull();
    expect(screen.getByTestId('identity-workspace-acme')).not.toHaveTextContent(
      'Current',
    );
    expect(screen.getByTestId('identity-create-workspace')).toHaveTextContent(
      'Create another workspace',
    );
  });

  it('offers Connect more accounts to admins and asks others to ask an Admin', async () => {
    const user = userEvent.setup();
    renderWithProviders(<IdentityMenu />);
    await user.click(await screen.findByTestId('identity-button'));
    expect(screen.getByTestId('identity-connect-more')).toHaveTextContent(
      'Connect more accounts',
    );
    expect(screen.getByTestId('identity-connect-more')).toBeEnabled();
  });

  it('disables the connect row without channel-account:manage', async () => {
    can.value = false;
    const user = userEvent.setup();
    renderWithProviders(<IdentityMenu />);
    await user.click(await screen.findByTestId('identity-button'));
    const row = screen.getByTestId('identity-connect-more');
    expect(row).toHaveTextContent('Ask an Admin to connect accounts');
    expect(row).toBeDisabled();
  });
});
