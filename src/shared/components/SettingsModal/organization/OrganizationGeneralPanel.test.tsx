import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';

import { queryClient } from '@/core/http/queryClient.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { orgQueryKeys } from '@/shared/api/organization-query-keys.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { meContextQueryKey } from '@/shared/tenancy/me-context.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

/** The panel's copy as the bundle renders it — never the English literal. */
const copy = (key: string, lng = 'en') => i18n.t(key, { ns: SETTINGS_NS, lng });

const { fetchPagesMock, updateMock, uploadLogoMock, removeLogoMock } = vi.hoisted(() => ({
  fetchPagesMock: vi.fn(),
  updateMock: vi.fn(),
  uploadLogoMock: vi.fn(),
  removeLogoMock: vi.fn(),
}));
// The logo goes through magnozy-be's storage flow now (presign → storage → confirm → attach),
// not a `logoUrl` field on the rename PATCH — which the client silently dropped.
vi.mock('@/shared/api/organization-logo-api.ts', () => ({
  uploadOrganizationLogo: uploadLogoMock,
  removeOrganizationLogo: removeLogoMock,
}));
vi.mock('@/shared/tenancy/my-organizations.ts', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return { ...actual, updateOrganization: updateMock };
});
// Only the paginated fetch is stubbed: the list goes through the same fetcher
// and cache the switcher reads.
vi.mock('@/shared/api/fetch-all-pages.ts', () => ({ fetchAllPages: fetchPagesMock }));
const { notifySuccessMock } = vi.hoisted(() => ({ notifySuccessMock: vi.fn() }));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { success: notifySuccessMock, error: vi.fn() },
}));

// Leave and Delete: the write, the session moved onto the next workspace, the navigation
// to `/` — each stubbed so the order between them can be read back.
const {
  navigateMock,
  useMeContextMock,
  leaveMock,
  deleteWorkspaceMock,
  renewSessionAfterLeavingMock,
  transferMock,
  hydrateMock,
  useMembersMock,
} = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  useMeContextMock: vi.fn(),
  leaveMock: vi.fn(),
  deleteWorkspaceMock: vi.fn(),
  renewSessionAfterLeavingMock: vi.fn(),
  transferMock: vi.fn(),
  hydrateMock: vi.fn(),
  useMembersMock: vi.fn(),
}));
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useNavigate: () => navigateMock,
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: useMeContextMock,
}));
vi.mock('@/shared/api/organization-api.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  leaveOrganization: leaveMock,
}));
vi.mock(
  '@/shared/components/SettingsModal/organization/general/general-api.ts',
  async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    deleteWorkspace: deleteWorkspaceMock,
    transferOwnership: transferMock,
  }),
);
vi.mock('@/shared/tenancy/switch.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  renewSessionAfterLeaving: renewSessionAfterLeavingMock,
}));

vi.mock('@/shared/tenancy/session-context.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  hydrateSessionContext: hydrateMock,
}));
vi.mock('@/shared/hooks/useMembers/index.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useMembers: useMembersMock,
}));

import { OrganizationGeneralPanel } from './OrganizationGeneralPanel.tsx';

const ACME_ID = `org_${'a'.repeat(21)}`;

function orgRow(overrides: Record<string, unknown> = {}) {
  return {
    id: ACME_ID,
    name: 'Acme Inc.',
    slug: 'acme',
    type: 'TEAM',
    status: 'ACTIVE',
    logo_url: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function setCanManage(value: boolean) {
  useAuthStore.setState({
    user: { id: 'u', email: 'a@b.test', role: 'user' },
    isAuthenticated: true,
  });
  useOrganizationStore.setState({
    organizationId: ACME_ID,
    organizationType: value ? 'TEAM' : 'PERSONAL',
    // `PATCH /tenancy/organization` and the logo routes enforce `organization:update`.
    permissions: value ? ['organization:update'] : [],
    permissionsResolved: true,
  });
}

/** The signed-in person holds `role` in the active workspace. */
function signedInAs(role: string) {
  useMeContextMock.mockReturnValue({
    data: {
      user: { id: 'usr_me' },
      myRoles: [{ id: 'rol_1', name: role, tone: 'sky', isSystem: true }],
    },
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  useMeContextMock.mockReturnValue({ data: undefined });
  useMembersMock.mockReturnValue({ rows: [] });
  navigateMock.mockResolvedValue(undefined);
  fetchPagesMock.mockResolvedValue([orgRow()]);
  updateMock.mockResolvedValue({
    id: ACME_ID,
    name: 'Acme Co.',
    slug: 'acme',
    status: 'active',
  });
  setCanManage(true);
});

describe('OrganizationGeneralPanel', () => {
  it('renders the org name + read-only slug', async () => {
    renderWithProviders(<OrganizationGeneralPanel />);
    expect(await screen.findByTestId('settings-section-org-general')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('org-name')).toHaveValue('Acme Inc.'));
    expect(screen.getByTestId('org-slug')).toHaveValue('acme');
  });

  it('saves a renamed organization', async () => {
    const user = userEvent.setup();
    renderWithProviders(<OrganizationGeneralPanel />);
    await waitFor(() => expect(screen.getByTestId('org-name')).toHaveValue('Acme Inc.'));
    const input = screen.getByTestId('org-name');
    await user.clear(input);
    await user.type(input, 'Acme Co.');
    await user.click(screen.getByTestId('org-general-save'));
    await waitFor(() => expect(updateMock).toHaveBeenCalledWith({ name: 'Acme Co.' }));
  });

  it('disables editing without the manage permission', async () => {
    setCanManage(false);
    renderWithProviders(<OrganizationGeneralPanel />);
    await waitFor(() => expect(screen.getByTestId('org-name')).toBeDisabled());
    expect(screen.queryByTestId('org-general-save')).not.toBeInTheDocument();
    expect(screen.queryByTestId('org-logo-upload')).not.toBeInTheDocument();
  });

  it('uploads a logo through the storage flow (FE-33)', async () => {
    uploadLogoMock.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderWithProviders(<OrganizationGeneralPanel />);
    // No logo yet: the row shows the workspace's initials and offers Upload.
    const upload = await screen.findByTestId('org-logo-upload');
    expect(upload).toHaveTextContent(copy(SETTINGS_KEYS.panels.general.uploadLogo));
    expect(screen.queryByTestId('org-logo-preview')).not.toBeInTheDocument();
    expect(screen.getByTestId('org-general-logo')).toHaveTextContent('AI');
    const file = new File(['logo-bytes'], 'logo.png', { type: 'image/png' });
    await user.upload(screen.getByTestId('org-logo-input'), file);
    await waitFor(() =>
      expect(uploadLogoMock).toHaveBeenCalledWith({ file, organizationId: ACME_ID }),
    );
    // The rename PATCH must not be dragged into a logo change.
    expect(updateMock).not.toHaveBeenCalled();
  });

  // magnozy-be refuses anything outside png/jpeg/webp — SVG included — so the client refuses it
  // first rather than spending a presign round trip to be told no.
  it('refuses a content type magnozy-be would reject, without calling the API', async () => {
    const user = userEvent.setup();
    renderWithProviders(<OrganizationGeneralPanel />);
    await screen.findByTestId('org-logo-upload');
    await user.upload(
      screen.getByTestId('org-logo-input'),
      new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' }),
    );
    expect(uploadLogoMock).not.toHaveBeenCalled();
  });

  it('removes an existing logo (FE-33)', async () => {
    fetchPagesMock.mockResolvedValue([
      orgRow({ logo_url: 'data:image/png;base64,AAAA' }),
    ]);
    const user = userEvent.setup();
    renderWithProviders(<OrganizationGeneralPanel />);
    const remove = await screen.findByTestId('org-logo-remove');
    // With a logo the row shows it and offers Replace.
    expect(screen.getByTestId('org-logo-preview').querySelector('img')).toHaveAttribute(
      'src',
      'data:image/png;base64,AAAA',
    );
    expect(screen.getByTestId('org-logo-upload')).toHaveTextContent(
      copy(SETTINGS_KEYS.panels.general.replaceLogo),
    );
    await user.click(remove);
    await waitFor(() => expect(removeLogoMock).toHaveBeenCalled());
    expect(updateMock).not.toHaveBeenCalled();
  });

  // ── SET-27: the wait is covered end to end ───────────────────────────────

  it('says it is working for the whole upload, not just part of it', async () => {
    // Regression: the busy state used to cover only the request, leaving the FileReader
    // window in front of it looking like nothing had happened. There is no reader any more —
    // the single mutation spans presign, storage write, confirm and attach — so one pending
    // flag now covers the entire wait the user experiences.
    let finishUpload: (() => void) | undefined;
    uploadLogoMock.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finishUpload = resolve;
        }),
    );

    setCanManage(true);
    const user = userEvent.setup();
    renderWithProviders(<OrganizationGeneralPanel />);

    const input = await screen.findByTestId('org-logo-input');
    await user.upload(
      input,
      new File(['x'.repeat(2048)], 'logo.png', { type: 'image/png' }),
    );

    const upload = await screen.findByTestId('org-logo-upload');
    await waitFor(() => expect(upload).toHaveAttribute('aria-busy', 'true'));
    // The app's one loader before the label, which stays as it is (Button `isLoading`).
    expect(upload.querySelector('[data-slot="spinner"]')).not.toBeNull();
    expect(upload).toBeDisabled();

    await act(async () => {
      finishUpload?.();
    });
    await waitFor(() => expect(upload).not.toBeDisabled());
  });

  // ── #76: Leave / Delete land on the next workspace, never a 404 ──────────

  /** Whether each stub first ran after the one before it. */
  const ranInOrder = (...mocks: { mock: { invocationCallOrder: number[] } }[]) => {
    const steps = mocks.map((mock) => mock.mock.invocationCallOrder[0] ?? Number.NaN);
    return steps.every((step, index) => index === 0 || step > (steps[index - 1] ?? step));
  };

  it('leaves, moves the session on, closes the confirm, lands on / and only then toasts', async () => {
    signedInAs('Editor');
    leaveMock.mockResolvedValue(undefined);
    renewSessionAfterLeavingMock.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderWithProviders(<OrganizationGeneralPanel />);
    await user.click(await screen.findByTestId('org-leave-open'));
    await user.click(await screen.findByTestId('org-leave-confirm-confirm'));

    await waitFor(() => expect(notifySuccessMock).toHaveBeenCalledTimes(1));
    expect(navigateMock).toHaveBeenCalledWith({ to: '/' });
    expect(screen.queryByTestId('org-leave-confirm')).not.toBeInTheDocument();
    expect(
      ranInOrder(
        leaveMock,
        renewSessionAfterLeavingMock,
        navigateMock,
        notifySuccessMock,
      ),
    ).toBe(true);
  });

  it('deletes, moves the session on, closes the confirm, lands on / and only then toasts', async () => {
    signedInAs('Owner');
    deleteWorkspaceMock.mockResolvedValue(undefined);
    renewSessionAfterLeavingMock.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderWithProviders(<OrganizationGeneralPanel />);
    await user.click(await screen.findByTestId('org-delete-open'));
    await user.click(await screen.findByTestId('org-delete-confirm-confirm'));

    await waitFor(() => expect(notifySuccessMock).toHaveBeenCalledTimes(1));
    expect(navigateMock).toHaveBeenCalledWith({ to: '/' });
    expect(screen.queryByTestId('org-delete-confirm')).not.toBeInTheDocument();
    expect(
      ranInOrder(
        deleteWorkspaceMock,
        renewSessionAfterLeavingMock,
        navigateMock,
        notifySuccessMock,
      ),
    ).toBe(true);
  });

  // A renewal that fails hands the tab to a full load of `/` and never settles
  // (`renewSessionAfterLeaving`): nothing of the panel's may run after it.
  it('neither closes, navigates nor toasts while the tab leaves for a full load', async () => {
    signedInAs('Owner');
    deleteWorkspaceMock.mockResolvedValue(undefined);
    renewSessionAfterLeavingMock.mockReturnValue(new Promise<never>(() => undefined));
    const user = userEvent.setup();
    renderWithProviders(<OrganizationGeneralPanel />);
    await user.click(await screen.findByTestId('org-delete-open'));
    await user.click(await screen.findByTestId('org-delete-confirm-confirm'));

    await waitFor(() => expect(renewSessionAfterLeavingMock).toHaveBeenCalledTimes(1));
    expect(navigateMock).not.toHaveBeenCalled();
    expect(notifySuccessMock).not.toHaveBeenCalled();
    expect(screen.getByTestId('org-delete-confirm')).toBeInTheDocument();
  });

  // ── Bug 79: the former owner's open page follows the transfer ────────────

  const RAVI = {
    id: 'mem_ravi',
    userId: 'usr_ravi',
    name: 'Ravi Mehta',
    email: 'ravi@example.test',
    status: 'active',
    roleId: 'rol_admin',
    isOwner: false,
  };

  /** The caller's role as the open page reads it: a change re-renders the page, as the cache does. */
  const useRole = create(() => ({ name: 'Owner' }));

  async function transferToRavi() {
    useRole.setState({ name: 'Owner' });
    useMeContextMock.mockImplementation(() => ({
      data: {
        user: { id: 'usr_me' },
        myRoles: [{ id: 'rol_1', name: useRole().name, tone: 'sky', isSystem: true }],
      },
    }));
    useMembersMock.mockReturnValue({ rows: [RAVI] });
    transferMock.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderWithProviders(<OrganizationGeneralPanel />);
    await user.click(await screen.findByTestId('org-transfer-pick-mem_ravi'));
    await user.click(screen.getByTestId('org-transfer-go'));
    await user.type(await screen.findByTestId('org-transfer-typed'), 'Acme Inc.');
    await user.click(screen.getByTestId('org-transfer-confirm-confirm'));
    await waitFor(() => expect(notifySuccessMock).toHaveBeenCalledTimes(1));
    expect(transferMock).toHaveBeenCalledExactlyOnceWith('usr_ravi');
  }

  it('shows the former owner an Admin’s page right after the transfer', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    hydrateMock.mockImplementation(async () => {
      useMembersMock.mockReturnValue({ rows: [{ ...RAVI, isOwner: true }] });
      act(() => useRole.setState({ name: 'Admin' }));
    });
    await transferToRavi();

    expect(screen.queryByTestId('org-delete')).not.toBeInTheDocument();
    expect(screen.queryByTestId('org-transfer-go')).not.toBeInTheDocument();
    expect(screen.getByTestId('org-leave')).toBeInTheDocument();
    expect(screen.getByTestId('org-transfer')).toHaveTextContent(
      i18n.t(SETTINGS_KEYS.panels.general.transferReadOnly, {
        ns: SETTINGS_NS,
        lng: 'en',
        name: 'Ravi',
      }),
    );
    expect(invalidate).toHaveBeenCalledWith({ queryKey: orgQueryKeys.members(ACME_ID) });
    expect(invalidate).not.toHaveBeenCalledWith({ queryKey: meContextQueryKey });
    invalidate.mockRestore();
  });

  it('keeps the new owner’s name in the confirm when the members answer first', async () => {
    const reading = Promise.withResolvers<undefined>();
    hydrateMock.mockImplementation(() => {
      useMembersMock.mockReturnValue({ rows: [{ ...RAVI, isOwner: true }] });
      return reading.promise;
    });
    const done = transferToRavi();
    await waitFor(() => expect(hydrateMock).toHaveBeenCalled());
    expect(screen.getByTestId('org-transfer-confirm')).toHaveTextContent(
      i18n.t(SETTINGS_KEYS.panels.general.transferConfirmTitle, {
        ns: SETTINGS_NS,
        lng: 'en',
        name: 'Ravi',
        workspace: 'Acme Inc.',
      }),
    );
    reading.resolve(undefined);
    await done;
  });

  it('takes the answer only while this workspace is still the open one', async () => {
    await transferToRavi();
    const isCurrent = hydrateMock.mock.calls[0]?.[0] as () => boolean;
    expect(isCurrent()).toBe(true);
    useOrganizationStore.setState({ organizationId: 'org_other' });
    expect(isCurrent()).toBe(false);
  });

  it('still reports the transfer when the session cannot be read again, and tries once more', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    hydrateMock.mockRejectedValue(new Error('offline'));
    await transferToRavi();
    expect(hydrateMock).toHaveBeenCalledTimes(2);
    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({ queryKey: meContextQueryKey }),
    );
    invalidate.mockRestore();
  });
});
