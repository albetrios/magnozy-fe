import { useNavigate, useSearch } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';

import { queryClient } from '@/core/http/queryClient.ts';
import { i18n } from '@/lib/i18n/index.ts';
import { ensureNamespace } from '@/lib/i18n/load-namespace.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import { ANALYTICS_EVENTS } from '@/shared/analytics/analytics.constants.ts';
import { captureAnalyticsEvent } from '@/shared/analytics/capture.ts';
import { authApi } from '@/shared/api/auth-api.ts';
import { isSafeRedirectPath } from '@/shared/auth/redirect-safety.ts';
import { getAccessToken } from '@/shared/auth/token.ts';
import { reportError } from '@/shared/errors/errorHandler.ts';
import { isOrganizationMfaRequired } from '@/shared/errors/HttpError.ts';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';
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
  fittedWorkspaceName,
  GOAL_LOOKS,
  instagramHandleOf,
  templateBodyOf,
  type TemplateCopy,
  templateNeedsHello,
  templatePromisesButton,
} from '../../onboarding-flow.ts';

/** The workspace the wizard runs in: the one it created, or the one the user joined. */
export interface WizardWorkspace {
  id: string;
  slug: string;
  name: string;
}

/** For a goal that must say hello first: the builder's own starter hello, loaded when needed. */
async function starterHelloOf(
  goal: OnboardingGoal,
  copy: TemplateCopy,
): Promise<TemplateCopy['hello']> {
  if (!templateNeedsHello(goal, copy)) return undefined;
  const ns = I18N_NAMESPACES.automationBuilder;
  await ensureNamespace(useLocaleStore.getState().locale, ns);
  const t = i18n.getFixedT(null, ns);
  return { text: t('seed.helloText'), button: t('seed.helloButton') };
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

/**
 * The name the server has for a workspace (#30) — never the wizard's own copy, which already holds
 * what the user typed; `undefined` when neither read knows the workspace.
 */
function savedNameOf(organizationId: string): string | undefined {
  const active =
    queryClient.getQueryData<MeContext>(meContextQueryKey)?.activeOrganization;
  if (active?.id === organizationId) return active.name;
  return queryClient
    .getQueryData<OrganizationSummary[]>(myOrganizationsQueryKey)
    ?.find((organization) => organization.id === organizationId)?.name;
}

/**
 * After a rename: me/context carries the new name at once, so a second Continue sends none, and
 * both reads that show the name (as `useUpdateOrganization` lists them) are fetched again.
 */
function noteRename(organizationId: string, name: string): void {
  queryClient.setQueryData<MeContext>(meContextQueryKey, (prev) =>
    prev?.activeOrganization?.id === organizationId
      ? { ...prev, activeOrganization: { ...prev.activeOrganization, name } }
      : prev,
  );
  for (const queryKey of [myOrganizationsQueryKey, meContextQueryKey])
    void queryClient.invalidateQueries({ queryKey });
}

/** Pure: the greeting name — the first name, else the email's local part. */
export function firstNameOf(context: MeContext | undefined): string {
  const first = context?.user.firstName?.trim();
  if (first) return first;
  return context?.user.email.split('@')[0] ?? '';
}

/**
 * Pure: where the wizard lands when the team an invitee joined is closed by its 2FA rule (#28) —
 * the team's own URL, whose route screen says why and how in; `/` when it has no slug.
 */
export function closedTeamLandingOf(team: OrganizationSummary): {
  workspace: WizardWorkspace;
  href: string;
} {
  return {
    workspace: { id: team.id, slug: team.slug ?? '', name: team.name },
    href: team.slug ? `/organization/${team.slug}` : '/',
  };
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
  /**
   * The automation a failed exit left as a draft, under the key it was made with: a retry for the
   * same goal and account takes it, another goal makes its own (#16).
   */
  const createdAutomation = useRef<{ key: string; id: string; name: string } | null>(
    null,
  );

  const defaultName = (name: string) =>
    fittedWorkspaceName(name || t(KEYS.workspace.fallbackFirstName), (part) =>
      t(KEYS.workspace.defaultName, { name: part }),
    );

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
      if (activeId !== joined.id) {
        try {
          await switchToOrganization(joined.id);
        } catch (error) {
          if (!isOrganizationMfaRequired(error)) throw error;
          await landOnClosedTeam(joined);
          // The tab has left for the team's 2FA screen: nothing of the step may run after this.
          return new Promise<never>(() => undefined);
        }
      }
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
    // A name the user typed stays, back to Connect and forward again; one made here follows.
    const named = state.data.workspaceName;
    const made = [firstName, state.data.connection?.handle ?? firstName].map(defaultName);
    const typed = named !== '' && !made.includes(named);
    state.patch({
      connection,
      workspaceName:
        joined?.name ?? (typed ? named : defaultName(connection?.handle ?? firstName)),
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
      if (!joined && savedNameOf(workspace.id) !== name) {
        const renamed = await updateOrganization({ name });
        noteRename(renamed.id, renamed.name);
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
      await switchToOrganization(workspace.id).catch((error: unknown) => {
        // A team whose 2FA rule closes it to this session (#28): land all the same — its route
        // says why and opens it once 2FA is set up. Anything else is a failed finish.
        if (!isOrganizationMfaRequired(error)) throw error;
      });
    }
    state.complete();
    state.setLanding(landing);
    await navigate({ href, replace: true });
  };

  /**
   * The team an invitee joined answered the switch with its 2FA rule (403 `mfa_required`, Round 2
   * #28): a person without 2FA now signs in (contract C4), and every step here needs that team —
   * Meta connects for it, the workspace and the first automation are its. So the wizard stops:
   * onboarding is stamped complete (as Skip does) and the tab lands on the team, whose route
   * screen says why it is closed and opens it once 2FA is set up. One landing, however many
   * switches meet the rule; a failed landing can be tried again.
   */
  const closedTeamLanding = useRef<Promise<void> | null>(null);
  const landOnClosedTeam = (team: OrganizationSummary): Promise<void> => {
    if (!closedTeamLanding.current) {
      const landing = closedTeamLandingOf(team);
      closedTeamLanding.current = finish(
        landing.workspace,
        { kind: 'quiet' },
        landing.href,
      ).catch((error: unknown) => {
        closedTeamLanding.current = null;
        throw error;
      });
    }
    return closedTeamLanding.current;
  };

  useEffect(() => {
    if (!contextReady || !target || activeId === target) return;
    let alive = true;
    switchToOrganization(target).then(
      () => {
        if (alive) setSwitchedFor(target);
      },
      async (error: unknown) => {
        if (joined && target === joined.id && isOrganizationMfaRequired(error)) {
          try {
            await landOnClosedTeam(joined);
            return;
          } catch (landingError) {
            reportError(landingError, { scope: 'onboarding.closed-team' });
            notify.error(t(KEYS.finishFailed), { id: 'onboarding-finish' });
          }
        } else {
          reportError(error, { scope: 'onboarding.activate' });
        }
        if (alive) setSwitchedFor(target);
      },
    );
    return () => {
      alive = false;
    };
    // `joined` and `landOnClosedTeam` follow `target` and the context; a new switch only for those.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextReady, activeId, target]);

  /** The channel account the first automation runs on: the connected one, else the first. */
  const accountId = async (): Promise<string | null> => {
    const connected = useOnboardingStore.getState().data.connection?.channelAccountId;
    if (connected) return connected;
    const accounts = await listOnboardingAccounts().catch(() => []);
    return accounts[0]?.id ?? null;
  };

  /**
   * Lands on the list after a go-live: the toast and the confetti — or, on an account paused in
   * Settings (a workspace joined later may have one), that it is on and answers nobody yet (AU-S1).
   * When the accounts cannot be read, neither is promised: the usual welcome.
   */
  const landLive = async (
    workspace: WizardWorkspace,
    name: string,
    channelAccountId: string,
  ) => {
    const accounts = await listOnboardingAccounts().catch(() => null);
    const isPaused = accounts?.find(
      (account) => account.id === channelAccountId,
    )?.isPaused;
    if (accounts === null) welcomeToast(workspace);
    else if (isPaused) notify.info(t(KEYS.onAccountPausedToast, { name }));
    else notify.success(t(KEYS.liveToast, { name }));
    await finish(
      workspace,
      { kind: accounts === null || isPaused ? 'welcome' : 'live' },
      `/organization/${workspace.slug}/automations`,
    );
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

  /**
   * Step 4: Go live, Edit it first (or "Add your link"), or Skip for now. Going live with words
   * that promise a button the template cannot have opens the draft in the builder instead (#16);
   * without an account, both connect Instagram first.
   */
  const exit = async (asked: Exit) => {
    if (busy) return;
    const state = useOnboardingStore.getState();
    const chosen: OnboardingGoal = state.data.goal ?? DEFAULT_GOAL;
    const copy: TemplateCopy = {
      name: t(KEYS.template(chosen, 'name')),
      you: t(KEYS.template(chosen, 'you')),
      freebie: t(KEYS.template(chosen, 'freebie')),
      words: asList(t(KEYS.template(chosen, 'words'), { returnObjects: true })),
    };
    setBusy(asked);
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
    const channelAccountId = asked === 'skip' ? null : await accountId();
    const kind = templatePromisesButton(chosen, copy)
      ? linkExitOf(asked, channelAccountId !== null)
      : asked;
    if (kind === 'skip' || !channelAccountId) {
      await exitWithoutAutomation(kind, workspace, chosen);
      return;
    }

    // Create (once) — the md's create-fail toast on any refusal.
    const key = automationKeyOf(workspace.id, chosen, channelAccountId);
    let automation = createdAutomation.current;
    try {
      if (automation?.key !== key) {
        copy.hello = await starterHelloOf(chosen, copy);
        const body = templateBodyOf(chosen, copy, channelAccountId);
        automation = { key, ...(await createOnboardingAutomation(body, key)) };
        createdAutomation.current = automation;
      }
      if (kind === 'live') await goLiveOnboardingAutomation(automation.id);
    } catch (error) {
      reportError(error, { scope: 'onboarding.automation' });
      notify.error(t(KEYS.createFailed), { id: 'onboarding-automation' });
      setBusy(null);
      return;
    }
    try {
      if (kind === 'live') {
        await landLive(workspace, automation.name, channelAccountId);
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

/**
 * Pure: the exit for words that promise a button they lack (#16): the draft is edited, never put
 * live; with no account to make it on, the `live` exit's "Connect Instagram" comes first.
 */
function linkExitOf(asked: Exit, hasAccount: boolean): Exit {
  if (asked === 'skip') return asked;
  return hasAccount ? 'edit' : 'live';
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
