import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { queryClient } from '@/core/http/queryClient.ts';
import { i18n } from '@/lib/i18n/index.ts';
import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';
import {
  type MeContext,
  meContextQueryKey,
  type OrganizationSummary,
} from '@/shared/tenancy/me-context.ts';
import { myOrganizationsQueryKey } from '@/shared/tenancy/my-organization-summaries.ts';

import { useOnboardingWizard } from './useOnboardingWizard.ts';

const { postMock, patchMock, listMock } = vi.hoisted(() => ({
  postMock: vi.fn(),
  patchMock: vi.fn(),
  listMock: vi.fn(),
}));

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useNavigate: () => () => Promise.resolve(),
  useSearch: () => ({}),
}));
vi.mock('@/core/http/fetch-client.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  apiClient: { post: postMock, patch: patchMock, get: vi.fn() },
}));
vi.mock('@/shared/auth/refresh-timer.ts', () => ({ scheduleTokenRefresh: vi.fn() }));
vi.mock('@/shared/auth/service.ts', () => ({
  refreshAccessToken: vi.fn(),
  settleInFlightRefresh: () => Promise.resolve(),
}));
// The two reads the wizard waits for, over the real cache the switch writes.
vi.mock('@/shared/hooks/useMeContext/index.ts', async () => {
  const { useSyncExternalStore } = await import('react');
  return {
    useMeContext: () => ({
      data: useSyncExternalStore(
        (notify) => queryClient.getQueryCache().subscribe(notify),
        () => queryClient.getQueryData<MeContext>(meContextQueryKey),
      ),
      isPending: false,
      isError: false,
    }),
  };
});
vi.mock('@/shared/tenancy/my-organization-summaries.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useMyOrganizationSummaries: () => ({
    data: listMock(),
    isPending: false,
    isError: false,
  }),
}));

const TEAM_ID = 'org_abcdefghij0123456789x';
const wire = (name: string) => ({
  id: TEAM_ID,
  name,
  slug: 'nora',
  type: 'TEAM',
  status: 'ACTIVE',
  logo_url: null,
  created_at: '2026-12-23T00:00:00.000Z',
  updated_at: '2026-12-23T00:00:00.000Z',
});
const personal = {
  id: 'org_personal',
  name: 'Personal',
  type: 'PERSONAL',
  status: 'ACTIVE',
} as unknown as OrganizationSummary;

function signIn(active: Partial<OrganizationSummary>): void {
  queryClient.setQueryData(meContextQueryKey, {
    user: { firstName: 'Nora', email: 'nora@example.com' },
    activeOrganization: active,
    myPermissions: [],
    globalRole: null,
    deploymentFlags: { personalOrganizations: true, teamOrganizations: true },
  } as unknown as MeContext);
}

beforeEach(async () => {
  await i18n.loadNamespaces('onboarding');
  useOnboardingStore.getState().reset();
  listMock.mockReturnValue([personal]);
  signIn(personal);
  patchMock.mockImplementation((_path: string, body: { name: string }) =>
    Promise.resolve({ data: wire(body.name) }),
  );
});

afterEach(() => {
  queryClient.clear();
  vi.resetAllMocks();
});

describe('useOnboardingWizard — the created workspace', () => {
  it('goes on to the connect only once the new workspace is switched on, with one switch', async () => {
    let answerSwitch: () => void = () => undefined;
    postMock.mockImplementation((path: string, body: { name?: string }) => {
      if (path.endsWith('/tenancy/organizations'))
        return Promise.resolve({ data: wire(body.name ?? '') });
      return new Promise((resolve) => {
        answerSwitch = () =>
          resolve({
            data: {
              access_token: 'header.payload.signature',
              active_organization: wire('Nora'),
              my_permissions: [],
              global_role: null,
            },
          });
      });
    });
    const { result } = renderHook(() => useOnboardingWizard());
    const connect = vi.fn();
    await act(async () => {
      void result.current.ensureWorkspace('Nora').then(connect);
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    const switches = () =>
      postMock.mock.calls.filter(([path]) =>
        String(path).endsWith('/auth/switch-to-organization'),
      );
    expect(switches()).toHaveLength(1);
    expect(connect).not.toHaveBeenCalled();

    await act(async () => {
      answerSwitch();
      await vi.waitFor(() => expect(connect).toHaveBeenCalled());
    });
    expect(switches()).toHaveLength(1);
    expect(
      queryClient.getQueryData<MeContext>(meContextQueryKey)?.activeOrganization?.id,
    ).toBe(TEAM_ID);
  });

  /** The wizard back from Meta's login, its workspace made before with the email-based name. */
  function backFromMeta(shownName: string) {
    signIn({ id: TEAM_ID, name: 'Nora’s workspace', type: 'TEAM', status: 'ACTIVE' });
    const store = useOnboardingStore.getState();
    store.setCreatedOrganization({ id: TEAM_ID, slug: 'nora' });
    store.patch({ workspaceName: shownName });
    store.setStepIndex(1);
    return renderHook(() => useOnboardingWizard());
  }

  it.each([
    ['the name typed on the card', 'Riya Bakery'],
    ['the name the card shows, not renamed', '@riya.bakery’s workspace'],
  ])('saves %s as the team name', async (_case, shown) => {
    const { result } = backFromMeta(shown);
    await act(() => result.current.confirmWorkspace());

    expect(patchMock).toHaveBeenCalledTimes(1);
    expect(patchMock).toHaveBeenCalledWith(
      expect.stringContaining('/tenancy/organization'),
      { name: shown },
    );
    expect(useOnboardingStore.getState().stepIndex).toBe(2);
  });

  it('sends no second rename when the user goes back and continues again', async () => {
    const { result } = backFromMeta('Riya Bakery');
    await act(() => result.current.confirmWorkspace());
    act(() => useOnboardingStore.getState().setStepIndex(1));
    await act(() => result.current.confirmWorkspace());

    expect(patchMock).toHaveBeenCalledTimes(1);
  });

  it('refreshes what shows the name: me/context and the organization list', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = backFromMeta('Riya Bakery');
    await act(() => result.current.confirmWorkspace());

    const keys = invalidate.mock.calls.map(([filters]) => filters?.queryKey);
    expect(keys).toContainEqual(meContextQueryKey);
    expect(keys).toContainEqual(myOrganizationsQueryKey);
    invalidate.mockRestore();
  });

  it('sends no rename when the team already has the name, and stays on a refused one', async () => {
    const same = backFromMeta('Nora’s workspace');
    await act(() => same.result.current.confirmWorkspace());
    expect(patchMock).not.toHaveBeenCalled();
    same.unmount();

    patchMock.mockRejectedValueOnce(new Error('refused'));
    const refused = backFromMeta('Riya Bakery');
    await act(() => refused.result.current.confirmWorkspace());
    expect(useOnboardingStore.getState().stepIndex).toBe(1);
  });

  describe('the name after going back to Connect', () => {
    const connected = (handle: string) => ({
      channelAccountId: 'cha_1',
      handle,
      count: 1,
    });
    const nameAfter = (
      typed: string | null,
      next: ReturnType<typeof connected> | null,
    ) => {
      const { result } = renderHook(() => useOnboardingWizard());
      act(() => result.current.afterConnect(connected('@riya.one')));
      if (typed !== null)
        act(() => useOnboardingStore.getState().patch({ workspaceName: typed }));
      act(() => useOnboardingStore.getState().setStepIndex(0));
      act(() => result.current.afterConnect(next));
      return useOnboardingStore.getState().data.workspaceName;
    };

    it('stays as typed, whether connected again or skipped', () => {
      expect(nameAfter('Riya Bakery', connected('@riya.two'))).toBe('Riya Bakery');
      expect(nameAfter('Riya Bakery', null)).toBe('Riya Bakery');
    });

    it('follows the new account while it is still the one the wizard made', () => {
      expect(nameAfter(null, connected('@riya.two'))).toBe("@riya.two's workspace");
    });
  });

  it('keeps a made-up name within the 40 characters a workspace name may have', () => {
    const { result } = renderHook(() => useOnboardingWizard());
    const handle = `@${'a'.repeat(30)}`;
    const name = result.current.defaultName(handle);
    expect(name.length).toBeLessThanOrEqual(40);
    expect(name).toMatch(/^@a{20,}'s workspace$/);
    expect(result.current.defaultName('@riya')).toBe("@riya's workspace");
  });
});
