import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import type { Member } from '@/shared/api/organization-contracts.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { axeLabelInName } from '@/tests/utils/axe-label-in-name.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const { useMembersMock, usePlatformRolesMock } = vi.hoisted(() => ({
  useMembersMock: vi.fn(),
  usePlatformRolesMock: vi.fn(),
}));

vi.mock('@/shared/hooks/useMembers/index.ts', () => ({ useMembers: useMembersMock }));
vi.mock('@/shared/hooks/useRoles/index.ts', () => ({
  usePlatformRoles: usePlatformRolesMock,
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({
    data: { user: { id: 'usr_me' }, activeOrganization: { name: 'Acme', type: 'TEAM' } },
  }),
}));

import { roleScore } from './roles/roles-matrix.ts';
import { OrganizationRolesPanel } from './OrganizationRolesPanel.tsx';

const R = SETTINGS_KEYS.panels.roles.page;
const P = SETTINGS_KEYS.panels.members.page;

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const ROLES = [
  { id: 'rol_admin', name: 'Admin' },
  { id: 'rol_editor', name: 'Editor' },
  { id: 'rol_viewer', name: 'Viewer' },
];

function member(overrides: Partial<Member>): Member {
  return {
    id: 'mem_x',
    userId: 'usr_x',
    name: 'Someone',
    email: 'someone@example.com',
    status: 'active',
    roleIds: ['rol_viewer'],
    roleId: 'rol_viewer',
    isOwner: false,
    joinedAt: '2026-01-01T00:00:00.000Z',
    invitation: null,
    staffNumber: 1,
    phone: null,
    ...overrides,
  } as Member;
}

const MEMBERS = [
  member({
    id: 'mem_owner',
    userId: 'usr_me',
    name: 'Riya Shah',
    isOwner: true,
    roleId: 'rol_admin',
  }),
  member({ id: 'mem_ed1', userId: 'usr_1', name: 'Ann Lee', roleId: 'rol_editor' }),
  member({ id: 'mem_ed2', userId: 'usr_2', name: 'Bo Chan', roleId: 'rol_editor' }),
  // An invitee has not joined yet: never counted.
  member({
    id: 'mem_inv',
    userId: 'usr_3',
    name: 'New Person',
    status: 'invited',
    roleId: 'rol_editor',
  }),
];

function renderPanel() {
  return renderWithProviders(<OrganizationRolesPanel />, {
    initialEntries: ['/#settings/organization/roles'],
  });
}

describe('OrganizationRolesPanel', () => {
  beforeEach(() => {
    useMembersMock.mockReturnValue({ rows: MEMBERS });
    usePlatformRolesMock.mockReturnValue({ roles: ROLES });
  });

  // D17: four fixed roles, no custom-role creation, editing or deleting.
  it('offers the four fixed roles as picker cards, and no way to make a new one', async () => {
    renderPanel();
    const cards = await screen.findByTestId('roles-cards');
    expect(within(cards).getAllByRole('button')).toHaveLength(4);
    for (const key of ['owner', 'admin', 'editor', 'viewer']) {
      expect(screen.getByTestId(`roles-card-${key}`)).toBeInTheDocument();
    }
    expect(screen.queryByRole('button', { name: /new role/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
  });

  it('counts joined members per role, the owner by the owner flag', async () => {
    renderPanel();
    // A card is named by what it shows — role, tagline, count (WCAG 2.5.3).
    expect(await screen.findByTestId('roles-card-owner')).toHaveAccessibleName(
      `${copy(P.roleOwner)}${copy(R.taglineOwner)}${copy(R.members, { count: 1 })}`,
    );
    // Two editors; the invitee is not counted.
    expect(screen.getByTestId('roles-card-editor')).toHaveTextContent(
      copy(R.members, { count: 2 }),
    );
    expect(screen.getByTestId('roles-card-viewer')).toHaveTextContent(
      copy(R.members, { count: 0 }),
    );
  });

  it('opens on Editor, and shows what it can do with its score', async () => {
    renderPanel();
    expect(await screen.findByTestId('roles-card-editor')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const matrix = screen.getByTestId('roles-matrix');
    expect(
      within(matrix).getByText(copy(R.whatTitle, { role: copy(P.roleEditor) })),
    ).toBeInTheDocument();
    const score = roleScore('editor');
    expect(
      within(matrix).getByText(
        copy(R.summary, { count: score.allowed, total: score.total }),
      ),
    ).toBeInTheDocument();
    // An editor builds automations but cannot touch billing.
    expect(within(matrix).getByText(copy(R.permBuildAutomations))).not.toHaveClass(
      'line-through',
    );
    expect(within(matrix).getByText(copy(R.permBilling))).toHaveClass('line-through');
    expect(within(matrix).getAllByText(copy(R.notAllowed)).length).toBeGreaterThan(0);
  });

  it('switches the matrix and the people list when another role is picked', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(await screen.findByTestId('roles-card-owner'));

    expect(screen.getByTestId('roles-card-owner')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByTestId('roles-card-editor')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    const matrix = screen.getByTestId('roles-matrix');
    // The owner may do everything, workspace deletion included.
    expect(within(matrix).getByText(copy(R.permDelete))).not.toHaveClass('line-through');
    expect(within(matrix).queryAllByText(copy(R.notAllowed))).toHaveLength(0);

    const who = screen.getByTestId('roles-who');
    expect(within(who).getByText(copy(R.whoTitle, { count: 1 }))).toBeInTheDocument();
    // The signed-in user is marked as "you".
    expect(within(who).getByText(copy(R.you, { name: 'Riya Shah' }))).toBeInTheDocument();
  });

  it('names who holds the picked role, and says so when nobody does', async () => {
    const user = userEvent.setup();
    renderPanel();
    const who = await screen.findByTestId('roles-who');
    expect(within(who).getByText('Ann Lee')).toBeInTheDocument();
    expect(within(who).getByText('Bo Chan')).toBeInTheDocument();
    expect(within(who).queryByText('New Person')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('roles-card-viewer'));
    expect(
      within(screen.getByTestId('roles-who')).getByText(copy(R.whoEmpty)),
    ).toBeInTheDocument();
  });

  it('sends role changes to Members', async () => {
    const user = userEvent.setup();
    const { router } = renderPanel();
    await user.click(await screen.findByTestId('roles-to-members'));
    await waitFor(() =>
      expect(router.state.location.hash).toBe('settings/organization/members'),
    );
    expect(screen.getByText(copy(R.fixedNote))).toBeInTheDocument();
  });

  it('labels each permission with the roles it is allowed for', async () => {
    renderPanel();
    await screen.findByTestId('roles-matrix');
    // Only "Delete the workspace" is the owner's alone.
    expect(
      screen.getAllByRole('img', {
        name: copy(R.allowedFor, { roles: copy(P.roleOwner) }),
      }),
    ).toHaveLength(1);
  });

  it('has no accessibility violations', async () => {
    const { container } = renderPanel();
    await screen.findByTestId('roles-matrix');
    expect(await axe(container)).toHaveNoViolations();
    const labelInName = await axeLabelInName(container);
    expect(labelInName.violations).toEqual([]);
    expect(labelInName.incomplete).toEqual([]);
  });
});
