import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import type { OrganizationPermission } from '@/core/rbac/policies.ts';
import i18n from '@/lib/i18n/i18n.ts';
import type { Member } from '@/shared/api/organization-contracts.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { axeLabelInName } from '@/tests/utils/axe-label-in-name.ts';
import { renderWithQueryClient } from '@/tests/utils/renderWithProviders.tsx';

const {
  useMembersMock,
  updateMutate,
  removeMutateAsync,
  removeMemberOptions,
  inviteMutateAsync,
  inviteOptions,
  resendMutate,
  revokeMutateAsync,
  notifyMock,
} = vi.hoisted(() => ({
  useMembersMock: vi.fn(),
  updateMutate: vi.fn(),
  removeMutateAsync: vi.fn(),
  /** Every options object `useRemoveMember` was constructed with. */
  removeMemberOptions: [] as unknown[],
  inviteMutateAsync: vi.fn(),
  inviteOptions: [] as unknown[],
  resendMutate: vi.fn(),
  revokeMutateAsync: vi.fn(),
  notifyMock: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    undo: vi.fn(),
  },
}));

vi.mock('@/shared/hooks/useMembers/index.ts', () => ({
  useMembers: useMembersMock,
  useUpdateMember: () => ({ mutate: updateMutate, isPending: false }),
  useRemoveMember: (options: unknown) => {
    removeMemberOptions.push(options);
    return { mutateAsync: removeMutateAsync, isPending: false };
  },
}));
vi.mock('@/shared/hooks/useRoles/index.ts', () => ({
  usePlatformRoles: () => ({
    roles: [
      { id: 'rol_owner', name: 'Owner' },
      { id: 'rol_admin', name: 'Admin' },
      { id: 'rol_editor', name: 'Editor' },
      { id: 'rol_viewer', name: 'Viewer' },
    ],
  }),
}));
vi.mock('@/shared/hooks/useInvitations/index.ts', () => ({
  useInviteMember: (options: unknown) => {
    inviteOptions.push(options);
    return { mutateAsync: inviteMutateAsync };
  },
  useResendInvitation: () => ({ mutate: resendMutate }),
  useRevokeInvitation: () => ({ mutateAsync: revokeMutateAsync }),
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({
    data: { user: { id: 'usr_me' }, activeOrganization: { name: 'Acme', type: 'TEAM' } },
  }),
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify: notifyMock }));

import { OrganizationMembersPanel } from './OrganizationMembersPanel.tsx';

const M = SETTINGS_KEYS.panels.members.page;

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

function member(overrides: Partial<Member>): Member {
  return {
    id: 'mem_x',
    userId: 'usr_x',
    name: 'Someone',
    email: 'someone@acme.test',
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

const OWNER = member({
  id: 'mem_owner',
  userId: 'usr_owner',
  name: 'Olu Owner',
  email: 'olu@acme.test',
  isOwner: true,
  roleIds: ['rol_owner'],
  roleId: 'rol_owner',
});
const ME = member({
  id: 'mem_me',
  userId: 'usr_me',
  name: 'Me Myself',
  email: 'me@acme.test',
  roleIds: ['rol_admin'],
  roleId: 'rol_admin',
});
const JO = member({
  id: 'mem_1',
  userId: 'usr_1',
  name: 'Jo Rivera',
  email: 'jo@acme.test',
  roleIds: ['rol_editor', 'rol_extra'],
  roleId: 'rol_editor',
});
const PENDING = member({
  id: 'mem_inv',
  userId: 'usr_inv',
  name: 'sam@acme.test',
  email: 'sam@acme.test',
  status: 'invited',
  roleIds: ['rol_viewer'],
  roleId: 'rol_viewer',
  joinedAt: '',
  invitation: { id: 'inv_1', expiresAt: '2099-01-01T00:00:00.000Z' },
});
const LAPSED = member({
  ...PENDING,
  id: 'mem_lapsed',
  email: 'old@acme.test',
  invitation: { id: 'inv_2', expiresAt: '2020-01-01T00:00:00.000Z' },
});

const MANAGES_EVERYTHING: OrganizationPermission[] = [
  'membership:create',
  'membership:update',
  'membership:delete',
  'role:read',
];

function listResult(overrides: Record<string, unknown> = {}) {
  return {
    rows: [OWNER, ME, JO, PENDING],
    isPending: false,
    isError: false,
    isSuccess: true,
    isFetching: false,
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: vi.fn(),
    refetch: vi.fn(),
    ...overrides,
  };
}

function setPermissions(permissions: OrganizationPermission[], type = 'TEAM') {
  useAuthStore.setState({
    user: { id: 'usr_me', email: 'me@acme.test', role: 'user' },
    isAuthenticated: true,
  });
  useOrganizationStore.setState({
    organizationId: 'org_acme',
    organizationType: type as 'TEAM' | 'PERSONAL',
    permissions,
    permissionsResolved: true,
  });
}

const renderPanel = () => renderWithQueryClient(<OrganizationMembersPanel />);

beforeEach(() => {
  vi.resetAllMocks();
  removeMemberOptions.length = 0;
  inviteOptions.length = 0;
  useMembersMock.mockReturnValue(listResult());
  removeMutateAsync.mockResolvedValue(undefined);
  inviteMutateAsync.mockResolvedValue(undefined);
  revokeMutateAsync.mockResolvedValue(undefined);
  setPermissions(MANAGES_EVERYTHING);
});

describe('OrganizationMembersPanel — states', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows a skeleton while the list loads, and nothing else', () => {
    useMembersMock.mockReturnValue(
      listResult({ rows: [], isPending: true, isSuccess: false }),
    );
    renderPanel();
    expect(screen.getByTestId('members-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('members-hero')).not.toBeInTheDocument();
  });

  it('offers a retry when the list fails', async () => {
    const refetch = vi.fn();
    useMembersMock.mockReturnValue(
      listResult({ rows: [], isError: true, isSuccess: false, refetch }),
    );
    const user = userEvent.setup();
    renderPanel();
    await user.click(
      within(screen.getByTestId('members-error')).getByTestId('retry-button'),
    );
    expect(refetch).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('members-list')).not.toBeInTheDocument();
  });

  it('loads the next page from the Load more button where the scroll cannot be watched when Show more is clicked', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const fetchNextPage = vi.fn();
    useMembersMock.mockReturnValue(listResult({ hasNextPage: true, fetchNextPage }));
    const user = userEvent.setup();
    renderPanel();
    await user.click(screen.getByTestId('members-load-more'));
    expect(fetchNextPage).toHaveBeenCalledTimes(1);
  });
});

describe('OrganizationMembersPanel — the team hero', () => {
  it('counts the joined people and the invitations waiting', () => {
    renderPanel();
    const hero = screen.getByTestId('members-hero');
    expect(hero).toHaveTextContent(copy(M.heroHead, { count: 3, workspace: 'Acme' }));
    expect(hero).toHaveTextContent(copy(M.heroWaiting, { count: 1 }));
    expect(hero).toHaveTextContent(copy(M.legendEditor, { count: 1 }));
  });

  it('says nobody is waiting when there are no invitations', () => {
    useMembersMock.mockReturnValue(listResult({ rows: [OWNER, ME] }));
    renderPanel();
    expect(screen.getByTestId('members-hero')).toHaveTextContent(copy(M.heroNobody));
    expect(screen.queryByTestId('members-pending')).not.toBeInTheDocument();
  });
});

describe('OrganizationMembersPanel — people', () => {
  it('lists joined people only, with role chips that filter them', async () => {
    const user = userEvent.setup();
    renderPanel();
    const people = screen.getByTestId('members-list');
    expect(within(people).getAllByTestId('members-row')).toHaveLength(3);
    // The pending invite sits in the same card, but never as a people row.
    expect(
      within(people)
        .getAllByTestId('members-row')
        .some((row) => row.textContent?.includes('sam@acme.test')),
    ).toBe(false);

    expect(screen.getByTestId('members-filter-editor')).toHaveTextContent('1');
    await user.click(screen.getByTestId('members-filter-editor'));
    expect(within(people).getAllByTestId('members-row')).toHaveLength(1);
    expect(within(people).getByText('Jo Rivera')).toBeInTheDocument();

    await user.click(screen.getByTestId('members-filter-viewer'));
    expect(within(people).getByTestId('members-empty')).toHaveTextContent(
      copy(M.emptyRole),
    );
  });

  it('finds a person by name or email, and says when nobody matches', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.type(screen.getByTestId('members-search'), 'jo@');
    const people = screen.getByTestId('members-list');
    expect(within(people).getAllByTestId('members-row')).toHaveLength(1);

    await user.clear(screen.getByTestId('members-search'));
    await user.type(screen.getByTestId('members-search'), 'zzz');
    expect(within(people).getByTestId('members-empty')).toHaveTextContent(
      copy(M.emptyQuery, { query: 'zzz' }),
    );
  });

  it('locks the owner’s and your own role, and says why', () => {
    renderPanel();
    expect(screen.queryByTestId('members-role-mem_owner')).not.toBeInTheDocument();
    expect(screen.queryByTestId('members-remove-mem_owner')).not.toBeInTheDocument();
    expect(screen.queryByTestId('members-role-mem_me')).not.toBeInTheDocument();
    expect(screen.getByText(copy(M.lockOwner))).toBeInTheDocument();
    expect(screen.getByText(copy(M.lockSelf))).toBeInTheDocument();
    expect(screen.getByText(copy(M.you))).toBeInTheDocument();
  });

  it('changes a role to the fixed role’s id, offers undo, and undoes to the old roles', async () => {
    const user = userEvent.setup();
    renderPanel();
    const segment = screen.getByTestId('members-role-mem_1');
    expect(within(segment).getByTestId('members-role-mem_1-editor')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(within(segment).getByTestId('members-role-mem_1-viewer'));

    expect(updateMutate).toHaveBeenCalledWith(
      { membershipId: 'mem_1', change: { roleIds: ['rol_viewer'] } },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    // The save lands: an undo toast names the change.
    updateMutate.mock.calls[0]?.[1].onSuccess();
    expect(notifyMock.undo).toHaveBeenCalledWith(
      copy(M.roleChanged, { name: 'Jo Rivera', role: copy(M.roleViewer) }),
      expect.objectContaining({ onUndo: expect.any(Function) }),
    );
    // Undo puts back every role the member held, main role first.
    notifyMock.undo.mock.calls[0]?.[1].onUndo();
    expect(updateMutate).toHaveBeenLastCalledWith(
      { membershipId: 'mem_1', change: { roleIds: ['rol_editor', 'rol_extra'] } },
      expect.anything(),
    );
  });

  it('sends nothing when the role a member already has is re-picked', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(screen.getByTestId('members-role-mem_1-editor'));
    expect(updateMutate).not.toHaveBeenCalled();
  });

  it('removes a member after a confirm, and says so once', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(screen.getByTestId('members-remove-mem_1'));
    expect(removeMutateAsync).not.toHaveBeenCalled();
    expect(
      screen.getByText(copy(M.removeTitle, { name: 'Jo Rivera' })),
    ).toBeInTheDocument();
    await user.click(screen.getByTestId('members-remove-confirm-confirm'));

    await waitFor(() =>
      expect(removeMutateAsync).toHaveBeenCalledWith({
        membershipId: 'mem_1',
        reason: 'not_needed',
      }),
    );
    expect(notifyMock.success).toHaveBeenCalledWith(
      copy(M.removed, { name: 'Jo Rivera' }),
    );
    // The panel owns the one confirmation: the mutation's own toast is off.
    expect(removeMemberOptions.at(-1)).toEqual({ suppressSuccessToast: true });
  });

  it('keeps the confirm open when the removal fails', async () => {
    removeMutateAsync.mockRejectedValueOnce(new Error('Forbidden'));
    const user = userEvent.setup();
    renderPanel();
    await user.click(screen.getByTestId('members-remove-mem_1'));
    await user.click(screen.getByTestId('members-remove-confirm-confirm'));
    await waitFor(() => expect(removeMutateAsync).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId('members-remove-confirm')).toBeInTheDocument();
    expect(notifyMock.success).not.toHaveBeenCalled();
  });

  it('with membership:update alone, changes roles but never removes', () => {
    setPermissions(['membership:update', 'role:read']);
    renderPanel();
    expect(screen.getByTestId('members-role-mem_1')).toBeInTheDocument();
    expect(screen.queryByTestId('members-remove-mem_1')).not.toBeInTheDocument();
  });

  it('shows the role read-only without membership:update', () => {
    setPermissions(['role:read']);
    renderPanel();
    expect(screen.queryByTestId('members-role-mem_1')).not.toBeInTheDocument();
    const row = screen.getAllByTestId('members-row')[2] as HTMLElement;
    expect(within(row).getByText(copy(M.roleEditor))).toBeInTheDocument();
  });
});

describe('OrganizationMembersPanel — inviting', () => {
  it('invites each address under the picked role, one request each', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.type(
      screen.getByTestId('members-invite-emails'),
      'a@acme.test, b@acme.test',
    );
    expect(screen.getByTestId('members-invite-send')).toHaveTextContent(
      copy(M.send, { count: 2 }),
    );
    await user.click(screen.getByTestId('members-invite-role-admin'));
    expect(screen.getByText(copy(M.hintAdmin))).toBeInTheDocument();
    await user.click(screen.getByTestId('members-invite-send'));

    await waitFor(() => expect(inviteMutateAsync).toHaveBeenCalledTimes(2));
    expect(inviteMutateAsync).toHaveBeenNthCalledWith(1, {
      email: 'a@acme.test',
      roleIds: ['rol_admin'],
    });
    expect(inviteMutateAsync).toHaveBeenNthCalledWith(2, {
      email: 'b@acme.test',
      roleIds: ['rol_admin'],
    });
    expect(notifyMock.success).toHaveBeenCalledWith(copy(M.sentMany, { count: 2 }));
    expect(screen.getByTestId('members-invite-emails')).toHaveValue('');
    // One toast for the batch: the per-request toasts and errors are off.
    expect(inviteOptions.at(-1)).toEqual({
      suppressSuccessToast: true,
      notifyOnError: false,
    });
  });

  it('defaults the invite to Editor', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.type(screen.getByTestId('members-invite-emails'), 'a@acme.test');
    await user.click(screen.getByTestId('members-invite-send'));
    await waitFor(() =>
      expect(inviteMutateAsync).toHaveBeenCalledWith({
        email: 'a@acme.test',
        roleIds: ['rol_editor'],
      }),
    );
    expect(notifyMock.success).toHaveBeenCalledWith(
      copy(M.sentOne, { email: 'a@acme.test' }),
    );
  });

  it('refuses an invalid address without a request', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.type(screen.getByTestId('members-invite-emails'), 'not-an-email');
    await user.click(screen.getByTestId('members-invite-send'));
    expect(
      screen.getByText(copy(M.invalid, { count: 1, emails: 'not-an-email' })),
    ).toBeInTheDocument();
    expect(screen.getByTestId('members-invite-emails')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(inviteMutateAsync).not.toHaveBeenCalled();
  });

  it('refuses someone already here or invited', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.type(screen.getByTestId('members-invite-emails'), 'sam@acme.test');
    await user.click(screen.getByTestId('members-invite-send'));
    expect(
      screen.getByText(copy(M.taken, { count: 1, emails: 'sam@acme.test' })),
    ).toBeInTheDocument();
    expect(inviteMutateAsync).not.toHaveBeenCalled();
  });

  it('keeps the addresses that failed, and names them', async () => {
    inviteMutateAsync
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('rate limited'));
    const user = userEvent.setup();
    renderPanel();
    await user.type(
      screen.getByTestId('members-invite-emails'),
      'a@acme.test b@acme.test',
    );
    await user.click(screen.getByTestId('members-invite-send'));
    await waitFor(() =>
      expect(notifyMock.error).toHaveBeenCalledWith(
        copy(M.someFailed, { emails: 'b@acme.test' }),
      ),
    );
    expect(screen.getByTestId('members-invite-emails')).toHaveValue('b@acme.test');
  });

  it('hides the invite card without membership:create', () => {
    setPermissions(['membership:update', 'membership:delete', 'role:read']);
    renderPanel();
    expect(screen.queryByTestId('members-invite')).not.toBeInTheDocument();
    expect(screen.getByText(copy(M.readOnly))).toBeInTheDocument();
  });

  it('hides the invite card without role:read (a role must be picked)', () => {
    setPermissions(['membership:create']);
    renderPanel();
    expect(screen.queryByTestId('members-invite')).not.toBeInTheDocument();
  });
});

describe('OrganizationMembersPanel — waiting to join', () => {
  it('lists pending invitations with their role and when the link expires', () => {
    renderPanel();
    const pending = screen.getByTestId('members-pending');
    expect(pending).toHaveTextContent(copy(M.pendingHead, { count: 1 }));
    const row = within(pending).getByTestId('members-pending-row');
    expect(row).toHaveTextContent('sam@acme.test');
    expect(row).toHaveTextContent(copy(M.roleViewer));
    expect(screen.getByTestId('members-invite-expiry-mem_inv')).toHaveTextContent(
      /^Link works until .*2099/,
    );
  });

  // magnozy-be sends a lapsed invitation again with a fresh link (T11) — so the row
  // must not claim the old link still works.
  it('says an invitation has expired, and still offers Send again and Cancel', () => {
    useMembersMock.mockReturnValue(listResult({ rows: [OWNER, LAPSED] }));
    renderPanel();
    expect(screen.getByTestId('members-invite-expiry-mem_lapsed')).toHaveTextContent(
      copy(SETTINGS_KEYS.panels.members.inviteExpired),
    );
    expect(screen.getByTestId('members-resend-mem_lapsed')).toBeInTheDocument();
    expect(screen.getByTestId('members-cancel-invite-mem_lapsed')).toBeInTheDocument();
  });

  it('sends again by the invited MEMBERSHIP id', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(screen.getByTestId('members-resend-mem_inv'));
    expect(resendMutate).toHaveBeenCalledWith('mem_inv');
  });

  it('confirms, then revokes the invitation — never the bare membership delete', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(screen.getByTestId('members-cancel-invite-mem_inv'));
    const dialog = screen.getByTestId('members-cancel-invite-confirm');
    expect(dialog).toHaveTextContent('sam@acme.test');
    // "Keep invitation", not a bare "Cancel" beside "Cancel invitation".
    expect(screen.getByTestId('members-cancel-invite-confirm-cancel')).toHaveTextContent(
      copy(M.keepInvite),
    );
    await user.click(screen.getByTestId('members-cancel-invite-confirm-confirm'));
    await waitFor(() => expect(revokeMutateAsync).toHaveBeenCalledWith('mem_inv'));
    expect(removeMutateAsync).not.toHaveBeenCalled();
  });

  it('keeps the invitation when the dialog is dismissed', async () => {
    const user = userEvent.setup();
    renderPanel();
    await user.click(screen.getByTestId('members-cancel-invite-mem_inv'));
    await user.click(screen.getByTestId('members-cancel-invite-confirm-cancel'));
    await waitFor(() =>
      expect(
        screen.queryByTestId('members-cancel-invite-confirm'),
      ).not.toBeInTheDocument(),
    );
    expect(revokeMutateAsync).not.toHaveBeenCalled();
  });

  it('keeps the confirm open when the revoke fails', async () => {
    revokeMutateAsync.mockRejectedValueOnce(new Error('Forbidden'));
    renderPanel();
    fireEvent.click(screen.getByTestId('members-cancel-invite-mem_inv'));
    fireEvent.click(await screen.findByTestId('members-cancel-invite-confirm-confirm'));
    await waitFor(() => expect(revokeMutateAsync).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId('members-cancel-invite-confirm')).toBeInTheDocument();
  });

  // Each control on its own magnozy-be code.
  it('with membership:update alone, an invited row offers Send again — never Cancel', () => {
    setPermissions(['membership:update']);
    renderPanel();
    expect(screen.getByTestId('members-resend-mem_inv')).toBeInTheDocument();
    expect(screen.queryByTestId('members-cancel-invite-mem_inv')).not.toBeInTheDocument();
  });

  it('with membership:delete alone, Cancel only — no Send again, no role change', () => {
    setPermissions(['membership:delete']);
    renderPanel();
    expect(screen.getByTestId('members-cancel-invite-mem_inv')).toBeInTheDocument();
    expect(screen.queryByTestId('members-resend-mem_inv')).not.toBeInTheDocument();
    expect(screen.queryByTestId('members-role-mem_1')).not.toBeInTheDocument();
  });

  it('with membership:create alone, neither — inviting is not managing an invite', () => {
    setPermissions(['membership:create', 'role:read']);
    renderPanel();
    expect(screen.queryByTestId('members-resend-mem_inv')).not.toBeInTheDocument();
    expect(screen.queryByTestId('members-cancel-invite-mem_inv')).not.toBeInTheDocument();
  });
});

describe('OrganizationMembersPanel — accessibility', () => {
  it('has no accessibility violations', async () => {
    const { container } = renderPanel();
    expect(await axe(container)).toHaveNoViolations();
  });

  // WCAG 2.5.3: each row button's label starts with the words it shows ("Send again to …").
  it('names every row action with the words it shows', async () => {
    const { container } = renderPanel();
    const labelInName = await axeLabelInName(container);
    expect(labelInName.violations).toEqual([]);
    expect(labelInName.incomplete).toEqual([]);
    expect(screen.getByTestId('members-resend-mem_inv')).toHaveAccessibleName(
      copy(M.resendAria, { email: 'sam@acme.test' }),
    );
  });
});
