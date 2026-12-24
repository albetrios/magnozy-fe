import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type {
  OnboardingGoal,
  OnboardingStep,
} from '@/shared/store/useOnboardingStore/index.ts';

/** i18next namespace for this island — matches `src/locales/en/onboarding.json`. */
export const ONBOARDING_NS = I18N_NAMESPACES.onboarding;

// ── i18n keys (stable paths — strings live in locale JSON) ───────────────────

/**
 * Translation key paths of the onboarding namespace (the copy lives in the locale JSON).
 */
export const ONBOARDING_KEYS = {
  manifest: { title: 'manifest.title' },
  progressAria: 'progressAria',
  kicker: {
    connect: 'kicker.connect',
    workspace: 'kicker.workspace',
    goal: 'kicker.goal',
    first: 'kicker.first',
  } satisfies Record<OnboardingStep, string>,
  band: 'band',
  back: 'back',
  skip: 'skip',
  continue: 'continue',
  connect: {
    h1: 'connect.h1',
    body: 'connect.body',
    promises: {
      lock: 'connect.promises.lock',
      eye: 'connect.promises.eye',
      clock: 'connect.promises.clock',
    },
    permsHead: 'connect.permsHead',
    perms: 'connect.perms',
    cta: 'connect.cta',
    ctaBusy: 'connect.ctaBusy',
    why: 'connect.why',
    whyBody: 'connect.whyBody',
    other: 'connect.other',
    otherToast: 'connect.otherToast',
  },
  workspace: {
    tagConnected: 'workspace.tagConnected',
    tagReady: 'workspace.tagReady',
    h1: 'workspace.h1',
    renameAria: 'workspace.renameAria',
    rename: 'workspace.rename',
    save: 'workspace.save',
    nameAria: 'workspace.nameAria',
    subConnected: 'workspace.subConnected',
    subSkipped: 'workspace.subSkipped',
    subJoined: 'workspace.subJoined',
    defaultName: 'workspace.defaultName',
    fallbackFirstName: 'workspace.fallbackFirstName',
  },
  goal: {
    h1: 'goal.h1',
    sub: 'goal.sub',
    groupAria: 'goal.groupAria',
    toast: 'goal.toast',
    option: (goal: OnboardingGoal) => `goal.options.${goal}`,
  },
  first: {
    h1: 'first.h1',
    subGoal: 'first.subGoal',
    subGeneric: 'first.subGeneric',
    subGoalLink: 'first.subGoalLink',
    subGenericLink: 'first.subGenericLink',
    on: 'first.on',
    onAny: 'first.onAny',
    noAccount: 'first.noAccount',
    goLive: 'first.goLive',
    addLink: 'first.addLink',
    editFirst: 'first.editFirst',
    chainJoin: 'first.chainJoin',
  },
  template: (
    goal: OnboardingGoal,
    part: 'name' | 'them' | 'you' | 'link' | 'freebie' | 'chain' | 'words',
  ) => `templates.${goal}.${part}`,
  panel: {
    headBefore: 'panel.head.before',
    headMark: 'panel.head.mark',
    headAfter: 'panel.head.after',
    trackAria: 'panel.trackAria',
    track: {
      account: 'panel.track.account',
      connect: 'panel.track.connect',
      goal: 'panel.track.goal',
      first: 'panel.track.first',
    },
    done: 'panel.done',
    skipped: 'panel.skipped',
    now: 'panel.now',
    nowWorkspace: 'panel.nowWorkspace',
    access: {
      head: 'panel.access.head',
      can: 'panel.access.can',
      cannot: 'panel.access.cannot',
      read: 'panel.access.read',
      send: 'panel.access.send',
      post: 'panel.access.post',
      credentials: 'panel.access.password',
      needsPro: 'panel.access.needsPro',
      howSwitch: 'panel.access.howSwitch',
      how: 'panel.access.how',
    },
    setup: {
      head: 'panel.setup.head',
      notConnected: 'panel.setup.notConnected',
      connected: 'panel.setup.connected',
      connectedMany: 'panel.setup.connectedMany',
      connectLater: 'panel.setup.connectLater',
      workspace: 'panel.setup.workspace',
      notNamed: 'panel.setup.notNamed',
    },
  },
  liveToast: 'liveToast',
  /** Live on a workspace's paused account: on, and answering nobody until it is resumed (AU-S1). */
  onAccountPausedToast: 'onAccountPausedToast',
  welcomeToast: 'welcomeToast',
  createFailed: 'createFailed',
  connectFirst: 'connectFirst',
  workspaceFailed: 'workspaceFailed',
  finishFailed: 'finishFailed',
  session: { loadError: 'session.loadError' },
} as const;

// ── Motion and limits (onboarding.md › Motion; reading/B §3.6) ──────────────

/**
 * The onboarding wizard's timings in milliseconds (rename-field focus).
 */
export const ONBOARDING_TIMING_MS = {
  /** Rename: focus and select the field once it has mounted. */
  renameFocus: 40,
} as const;

/** The workspace name's hard cap in the wizard (magnozy-be allows 255). */
export const WORKSPACE_NAME_MAX = 40;

// ── Test IDs ─────────────────────────────────────────────────────────────────

/**
 * Stable `data-testid` values for the onboarding page, its card and every step's
 * controls.
 */
export const ONBOARDING_TEST_IDS = {
  page: 'onboarding-page',
  card: 'onboarding-card',
  progress: 'onboarding-progress',
  back: 'onboarding-back',
  skip: 'onboarding-skip',
  connectCta: 'onboarding-connect-cta',
  why: 'onboarding-why',
  otherAccount: 'onboarding-other-account',
  workspaceRename: 'onboarding-workspace-rename',
  workspaceInput: 'onboarding-workspace-input',
  workspaceSave: 'onboarding-workspace-save',
  continue: 'onboarding-continue',
  goal: (goal: OnboardingGoal) => `onboarding-goal-${goal}`,
  goLive: 'onboarding-go-live',
  addLink: 'onboarding-add-link',
  editFirst: 'onboarding-edit-first',
  skipFinal: 'onboarding-skip-final',
  contextGate: 'onboarding-context-gate',
  stepError: 'onboarding-step-error',
  panel: 'onboarding-panel',
  howSwitch: 'onboarding-how-switch',
} as const;
