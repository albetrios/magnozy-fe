import { useNavigate, useSearch } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';

import { queryClient } from '@/core/http/queryClient.ts';
import { ANALYTICS_EVENTS } from '@/shared/analytics/analytics.constants.ts';
import { captureAnalyticsEvent } from '@/shared/analytics/capture.ts';
import { authApi } from '@/shared/api/auth-api.ts';
import { isSafeRedirectPath } from '@/shared/auth/redirect-safety.ts';
import { getAccessToken } from '@/shared/auth/token.ts';
import { reportError } from '@/shared/errors/errorHandler.ts';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { notify } from '@/shared/notify/index.ts';
import {
  ONBOARDING_STEPS,
  type OnboardingGoal,
  type OnboardingLanding,
  useOnboardingStore,
} from '@/shared/store/useOnboardingStore/index.ts';
import {
  type MeContext,
  meContextQueryKey,
  type OrganizationSummary,
} from '@/shared/tenancy/me-context.ts';
import {
  myOrganizationsQueryKey,
  useMyOrganizationSummaries,
} from '@/shared/tenancy/my-organization-summaries.ts';
import {
  createOrganization,
  updateOrganization,
} from '@/shared/tenancy/my-organizations.ts';
import { hydrateSessionContext } from '@/shared/tenancy/session-context.ts';
import { switchToOrganization } from '@/shared/tenancy/switch.ts';

import {
  createOnboardingAutomation,
  goLiveOnboardingAutomation,
  listOnboardingAccounts,
} from '../../onboarding.api.ts';
import { ONBOARDING_KEYS as KEYS, ONBOARDING_NS } from '../../onboarding.constants.ts';
import type { OnboardingSearch } from '../../onboarding.search.ts';
import {
  automationKeyOf,
  DEFAULT_GOAL,
  GOAL_LOOKS,
  instagramHandleOf,
  templateBodyOf,
} from '../../onboarding-flow.ts';

/** The workspace the wizard runs in: the one it created, or the one the user joined. */
export interface WizardWorkspace {
  id: string;
  slug: string;
  name: string;
}

/** Pure: the sole active team the user already belongs to (an invitee), when nothing was created. */
export function joinedWorkspaceOf(
  organizations: readonly OrganizationSummary[],
  createdOrganizationId: string | null,
): OrganizationSummary | null {
  if (createdOrganizationId) return null;
  const teams = organizations.filter((o) => o.type === 'TEAM' && o.status === 'ACTIVE');
  return teams.length === 1 ? (teams[0] ?? null) : null;
}

/** Pure: the greeting name — the first name, else the email's local part. */
export function firstNameOf(context: MeContext | undefined): string {
  const first = context?.user.firstName?.trim();
  if (first) return first;
  return context?.user.email.split('@')[0] ?? '';
}

type Exit = 'live' | 'edit' | 'skip';

/**
 * The onboarding wizard's state and writes (L18). The workspace is created the first time
 * it is needed — before Meta's login (magnozy-be connects for the active team organization
 * only) or at step 2's Continue — and never twice (`createdOrganizationId`). Every exit
 * stamps onboarding complete BEFORE navigating, because the workspace guards send a user
 * who is not onboarded straight back here.
 */
export function useOnboardingWizard() {
  const { t } = useTranslation(ONBOARDING_NS);
  const navigate = useNavigate();
  const search: OnboardingSearch = useSearch({ strict: false });
  const store = useOnboardingStore(
    useShallow((s) => ({
      stepIndex: s.stepIndex,
      data: s.data,
      createdOrganizationId: s.createdOrganizationId,
      createdOrganizationSlug: s.createdOrganizationSlug,
    })),
  );
  const meContextQuery = useMeContext();
  const organizationsQuery = useMyOrganizationSummaries();
  const context = meContextQuery.data;
  const organizations = organizationsQuery.data ?? [];
  const contextReady =
    !(meContextQuery.isPending || meContextQuery.isError) &&
    Boolean(context) &&
    !(organizationsQuery.isPending || organizationsQuery.isError);

  const firstName = firstNameOf(context);
  const joined = joinedWorkspaceOf(organizations, store.createdOrganizationId);
  const step = ONBOARDING_STEPS[store.stepIndex] ?? 'connect';
  const goal = store.data.goal;
  const [busy, setBusy] = useState<Exit | 'workspace' | null>(null);
  /** The automation a failed go-live left as a draft — a retry goes live with it. */
  const createdAutomation = useRef<{ id: string; name: string } | null>(null);

  const defaultName = (name: string) =>
    t(KEYS.workspace.defaultName, {
      name: name || t(KEYS.workspace.fallbackFirstName),
    });

  /**
   * Meta's full-page return reboots the app on whichever workspace the session restored.
   * The login state belongs to the created workspace, so it is made active first; the grant
   * stage waits for that (`ready`).
   */
  const activeId = context?.activeOrganization?.id ?? null;
  const target = store.createdOrganizationId ?? joined?.id ?? null;
  /** The workspace a switch was tried for (done or failed) — the grant goes on either way. */
  const [switchedFor, setSwitchedFor] = useState<string | null>(null);
  const activeReady =
    contextReady && (!target || activeId === target || switchedFor === target);
  useEffect(() => {
    if (!contextReady || !target || activeId === target) return;
    let alive = true;
    switchToOrganization(target)
      .catch((error: unknown) => reportError(error, { scope: 'onboarding.activate' }))
      .finally(() => {
        if (alive) setSwitchedFor(target);
      });
    return () => {
      alive = false;
    };
  }, [contextReady, activeId, target]);

  /** Create (once) and activate the wizard's workspace. */
  const ensureWorkspace = async (name: string): Promise<WizardWorkspace> => {
    const state = useOnboardingStore.getState();
    if (state.createdOrganizationId && state.createdOrganizationSlug) {
      const current = queryClient.getQueryData<MeContext>(meContextQueryKey);
      if (current?.activeOrganization?.id !== state.createdOrganizationId) {
        await switchToOrganization(state.createdOrganizationId);
      }
      return {
        id: state.createdOrganizationId,
        slug: state.createdOrganizationSlug,
        name: state.data.workspaceName || name,
      };
    }
    if (joined) {
      if (activeId !== joined.id) await switchToOrganization(joined.id);
      return { id: joined.id, slug: joined.slug ?? '', name: joined.name };
    }
    const organization = await createOrganization({ name });
    state.setCreatedOrganization({ id: organization.id, slug: organization.slug });
    state.patch({ workspaceName: organization.name });
    // The picker, the switcher and Settings read this list (ONB-7).
    void queryClient.invalidateQueries({ queryKey: myOrganizationsQueryKey });
    await switchToOrganization(organization.id);
    return { id: organization.id, slug: organization.slug, name: organization.name };
  };

  /** Step 1 → 2 after the connect result (or Skip). */
  const afterConnect = (
    connection: {
      channelAccountId: string | null;
      handle: string;
      count: number;
    } | null,
  ) => {
    const state = useOnboardingStore.getState();
    const named = state.createdOrganizationId ? state.data.workspaceName : '';
    state.patch({
      connection,
      workspaceName:
        joined?.name ??
        (connection ? defaultName(connection.handle) : named || defaultName(firstName)),
    });
    state.setStepIndex(1);
    void navigate({
      to: '/onboarding',
      search: { redirect: search.redirect },
      replace: true,
    });
  };

  /** Step 2's Continue: create the workspace, or rename the one made for the login. */
  const confirmWorkspace = async () => {
    if (busy) return;
    const state = useOnboardingStore.getState();
    const name = state.data.workspaceName || defaultName(firstName);
    setBusy('workspace');
    try {
      const workspace = await ensureWorkspace(name);
      if (!joined && workspace.name !== name) {
        await updateOrganization({ name });
        void queryClient.invalidateQueries({ queryKey: myOrganizationsQueryKey });
      }
      state.patch({ workspaceName: name });
      state.setStepIndex(2);
    } catch (error) {
      reportError(error, { scope: 'onboarding.workspace' });
      notify.error(mapFrontendError(error) || t(KEYS.workspaceFailed), {
        id: 'onboarding-workspace',
      });
    } finally {
      setBusy(null);
    }
  };

  /** Stamp onboarding complete, refresh the session and land (onboarding.md › Exit points). */
  const finish = async (
    workspace: WizardWorkspace,
    landing: OnboardingLanding,
    href: string,
  ) => {
    const state = useOnboardingStore.getState();
    const token = getAccessToken();
    const handle = state.data.connection
      ? instagramHandleOf(state.data.connection.handle)
      : null;
    if (token) {
      // Best-effort: the picked goal (or `null` when skipped) and the connected handle.
      await authApi
        .updateProfile(
          {
            goal: state.data.goal ?? null,
            ...(handle ? { instagramHandle: handle } : {}),
          },
          token,
        )
        .catch((error: unknown) => reportError(error, { scope: 'onboarding.profile' }));
      await authApi.completeOnboarding(token);
    }
    captureAnalyticsEvent(ANALYTICS_EVENTS.onboardingCompleted);
    await queryClient.invalidateQueries({
      queryKey: myOrganizationsQueryKey,
      refetchType: 'none',
    });
    const refreshed = await hydrateSessionContext();
    if (refreshed.activeOrganization?.id !== workspace.id) {
      await switchToOrganization(workspace.id);
    }
    state.complete();
    state.setLanding(landing);
    await navigate({ href, replace: true });
  };

  /** The channel account the first automation runs on: the connected one, else the first. */
  const accountId = async (): Promise<string | null> => {
    const connected = useOnboardingStore.getState().data.connection?.channelAccountId;
    if (connected) return connected;
    const accounts = await listOnboardingAccounts().catch(() => []);
    return accounts[0]?.id ?? null;
  };

  /** Skip, or Go live / Edit with no account yet: land without creating anything. */
  const exitWithoutAutomation = async (
    kind: Exit,
    workspace: WizardWorkspace,
    chosen: OnboardingGoal,
  ) => {
    const base = `/organization/${workspace.slug}`;
    const list = `${base}/automations`;
    try {
      if (kind === 'live') {
        notify.info(t(KEYS.connectFirst));
        await finish(
          workspace,
          { kind: 'quiet' },
          `${base}/connect?from=${encodeURIComponent(list)}`,
        );
      } else if (kind === 'edit') {
        welcomeToast(workspace);
        await finish(
          workspace,
          { kind: 'quiet' },
          `${list}/new/edit?start=${GOAL_LOOKS[chosen].startId}`,
        );
      } else {
        const redirect =
          search.redirect && isSafeRedirectPath(search.redirect) ? search.redirect : list;
        welcomeToast(workspace);
        await finish(workspace, { kind: 'welcome' }, redirect);
      }
    } catch (error) {
      reportError(error, { scope: 'onboarding.finish' });
      notify.error(mapFrontendError(error) || t(KEYS.finishFailed), {
        id: 'onboarding-finish',
      });
    } finally {
      setBusy(null);
    }
  };

  const welcomeToast = (workspace: WizardWorkspace) =>
    notify.success(t(KEYS.welcomeToast, { workspace: workspace.name, firstName }));

  /** Step 4: Go live, Edit it first, or Skip for now. */
  const exit = async (kind: Exit) => {
    if (busy) return;
    setBusy(kind);
    const state = useOnboardingStore.getState();
    const chosen: OnboardingGoal = state.data.goal ?? DEFAULT_GOAL;
    const workspaceName = state.data.workspaceName || defaultName(firstName);
    let workspace: WizardWorkspace;
    try {
      workspace = await ensureWorkspace(workspaceName);
    } catch (error) {
      reportError(error, { scope: 'onboarding.workspace' });
      notify.error(t(KEYS.workspaceFailed), { id: 'onboarding-workspace' });
      setBusy(null);
      return;
    }
    const base = `/organization/${workspace.slug}`;
    // Skip, or a step 4 with no Instagram account to run on: nothing is created.
    const channelAccountId = kind === 'skip' ? null : await accountId();
    if (kind === 'skip' || !channelAccountId) {
      await exitWithoutAutomation(kind, workspace, chosen);
      return;
    }

    // Create (once) — the md's create-fail toast on any refusal.
    try {
      createdAutomation.current ??= await createOnboardingAutomation(
        templateBodyOf(
          chosen,
          {
            name: t(KEYS.template(chosen, 'name')),
            you: t(KEYS.template(chosen, 'you')),
            freebie: t(KEYS.template(chosen, 'freebie')),
            words: asList(t(KEYS.template(chosen, 'words'), { returnObjects: true })),
          },
          channelAccountId,
        ),
        automationKeyOf(workspace.id, chosen),
      );
      if (kind === 'live') await goLiveOnboardingAutomation(createdAutomation.current.id);
    } catch (error) {
      reportError(error, { scope: 'onboarding.automation' });
      notify.error(t(KEYS.createFailed), { id: 'onboarding-automation' });
      setBusy(null);
      return;
    }
    const automation = createdAutomation.current;
    try {
      if (kind === 'live') {
        notify.success(t(KEYS.liveToast, { name: automation.name }));
        await finish(workspace, { kind: 'live' }, `${base}/automations`);
      } else {
        welcomeToast(workspace);
        await finish(
          workspace,
          { kind: 'quiet' },
          `${base}/automations/${automation.id}/edit`,
        );
      }
    } catch (error) {
      reportError(error, { scope: 'onboarding.finish' });
      notify.error(mapFrontendError(error) || t(KEYS.finishFailed), {
        id: 'onboarding-finish',
      });
    } finally {
      setBusy(null);
    }
  };

  return {
    meContextQuery,
    organizationsQuery,
    contextReady,
    activeReady,
    firstName,
    joined,
    step,
    goal,
    data: store.data,
    createdOrganizationSlug: store.createdOrganizationSlug,
    search,
    busy,
    defaultName,
    ensureWorkspace,
    afterConnect,
    confirmWorkspace,
    exit,
  };
}

/** Pure: a translated list (`returnObjects`) as strings. */
export function asList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];
}

/**
 * What `useOnboardingWizard` returns: the wizard's state and its writes, as the
 * onboarding page and its steps consume them.
 */
export type OnboardingWizard = ReturnType<typeof useOnboardingWizard>;
