import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { PRODUCT_NAMESPACE } from '@/lib/product-identity.ts';

/**
 * Ordered steps of the onboarding card wizard (launch L18): connect Instagram → name the
 * workspace → pick a goal → put a first automation live.
 */
export const ONBOARDING_STEPS = ['connect', 'workspace', 'goal', 'first'] as const;

/** One step of the onboarding flow, in order. */
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** The four goals the goal step offers; magnozy-be stores the same values on `PATCH /users/me`. */
export const ONBOARDING_GOALS = ['comments', 'email', 'sell', 'support'] as const;

/** A goal the user can pick on the onboarding goal step. */
export type OnboardingGoal = (typeof ONBOARDING_GOALS)[number];

/** The Instagram account the connect step added (none when it was skipped). */
export interface OnboardingConnection {
  /** magnozy-be's channel account id (`cha_…`), when the pick answered one. */
  channelAccountId: string | null;
  /** "@handle" as shown. */
  handle: string;
  /** How many accounts were added. */
  count: number;
}

/** Data collected across the onboarding wizard (persisted so it is resumable). */
interface OnboardingData {
  /** The workspace's name as shown and saved (≤ 40 characters). */
  workspaceName: string;
  goal: OnboardingGoal | null;
  connection: OnboardingConnection | null;
}

/**
 * What the automations list does right after onboarding hands over (not persisted): a
 * `live` landing shows confetti, then the coach marks after 1400ms; a `welcome` landing
 * starts them after 700ms; `quiet` (the builder opened) shows neither. "Show me around" on the
 * Getting started card hands over a `welcome` landing too.
 */
export interface OnboardingLanding {
  kind: 'live' | 'welcome' | 'quiet';
}

interface OnboardingStore {
  /** Current step index into {@link ONBOARDING_STEPS}. */
  stepIndex: number;
  data: OnboardingData;
  completed: boolean;
  /**
   * Public id of the user this persisted progress belongs to. localStorage
   * outlives the session, so without an owner a NEW user on the same browser
   * would inherit the previous user's wizard step and data. `null` until first
   * claimed (also the shape of pre-existing stores from before this field existed —
   * those self-heal on the first {@link OnboardingStore.claimForUser}).
   */
  forUserId: string | null;
  /**
   * Id of the organization the wizard created. Set the moment creation succeeds so a
   * retry (or Meta's full-page return) never creates a DUPLICATE — it reuses this.
   */
  createdOrganizationId: string | null;
  /** Slug of the created org (mirrors {@link createdOrganizationId}) — where the wizard lands. */
  createdOrganizationSlug: string | null;
  /** The handover to the automations list — memory only, see {@link OnboardingLanding}. */
  landing: OnboardingLanding | null;

  setStepIndex: (index: number) => void;
  next: () => void;
  back: () => void;
  patch: (data: Partial<OnboardingData>) => void;
  setCreatedOrganization: (organization: { id: string; slug: string } | null) => void;
  complete: () => void;
  setLanding: (landing: OnboardingLanding | null) => void;
  reset: () => void;
  /**
   * Bind the persisted progress to `userId`, WIPING it first when it belongs
   * to a different (or unknown) user. The `/onboarding` route guard
   * (`requireOnboardingWorkspace` in `app/guards/route-guards.ts`) calls this in
   * `beforeLoad`, before the page renders (ONB-4).
   */
  claimForUser: (userId: string) => void;
}

/** The persisted part of {@link OnboardingStore} — everything but the actions and the landing. */
type OnboardingProgress = Pick<
  OnboardingStore,
  | 'stepIndex'
  | 'data'
  | 'completed'
  | 'forUserId'
  | 'createdOrganizationId'
  | 'createdOrganizationSlug'
>;

const INITIAL_DATA: OnboardingData = {
  workspaceName: '',
  goal: null,
  connection: null,
};

/**
 * Version of the persisted shape. Version 2 is the card wizard (L18): different steps and
 * data, so earlier progress restarts at the first step — only its owner and the created
 * organization (never duplicated) carry over.
 */
const ONBOARDING_STORE_VERSION = 2;

function idOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function isGoal(value: unknown): value is OnboardingGoal {
  return ONBOARDING_GOALS.some((goal) => goal === value);
}

function connectionOf(value: unknown): OnboardingConnection | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<Record<keyof OnboardingConnection, unknown>>;
  if (typeof raw.handle !== 'string' || raw.handle.length === 0) return null;
  return {
    channelAccountId: idOrNull(raw.channelAccountId),
    handle: raw.handle,
    count: typeof raw.count === 'number' && raw.count > 0 ? raw.count : 1,
  };
}

/** Bring progress persisted by an earlier version up to the current shape. */
export function migrateOnboardingProgress(
  persisted: unknown,
  version: number,
): OnboardingProgress {
  const stored = (persisted ?? {}) as Partial<Record<keyof OnboardingProgress, unknown>>;
  const carried = {
    completed: stored.completed === true,
    forUserId: idOrNull(stored.forUserId),
    createdOrganizationId: idOrNull(stored.createdOrganizationId),
    createdOrganizationSlug: idOrNull(stored.createdOrganizationSlug),
  };
  if (version < ONBOARDING_STORE_VERSION) {
    return { stepIndex: 0, data: INITIAL_DATA, ...carried };
  }
  const data = (stored.data ?? {}) as Partial<Record<keyof OnboardingData, unknown>>;
  const stepIndex = typeof stored.stepIndex === 'number' ? stored.stepIndex : 0;
  return {
    stepIndex: Math.min(Math.max(stepIndex, 0), ONBOARDING_STEPS.length - 1),
    data: {
      workspaceName: typeof data.workspaceName === 'string' ? data.workspaceName : '',
      goal: isGoal(data.goal) ? data.goal : null,
      connection: connectionOf(data.connection),
    },
    ...carried,
  };
}

const EMPTY_PROGRESS = {
  stepIndex: 0,
  data: INITIAL_DATA,
  completed: false,
  createdOrganizationId: null,
  createdOrganizationSlug: null,
} as const;

/**
 * Client-side onboarding progress. Persisted to localStorage so a user can close the tab
 * mid-flow — or leave for Meta's login — and resume where they left off. UI/session state
 * only: every write goes through the API.
 */
export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set) => ({
      ...EMPTY_PROGRESS,
      forUserId: null,
      landing: null,

      setStepIndex: (stepIndex) => set({ stepIndex }),
      next: () =>
        set((s) => ({
          stepIndex: Math.min(s.stepIndex + 1, ONBOARDING_STEPS.length - 1),
        })),
      back: () => set((s) => ({ stepIndex: Math.max(s.stepIndex - 1, 0) })),
      patch: (data) => set((s) => ({ data: { ...s.data, ...data } })),
      setCreatedOrganization: (organization) =>
        set({
          createdOrganizationId: organization?.id ?? null,
          createdOrganizationSlug: organization?.slug ?? null,
        }),
      complete: () => set({ completed: true }),
      setLanding: (landing) => set({ landing }),
      reset: () => set({ ...EMPTY_PROGRESS, forUserId: null, landing: null }),
      claimForUser: (userId) =>
        set((s) =>
          s.forUserId === userId ? s : { ...EMPTY_PROGRESS, forUserId: userId },
        ),
    }),
    {
      name: `${PRODUCT_NAMESPACE}-onboarding`,
      version: ONBOARDING_STORE_VERSION,
      partialize: (s): OnboardingProgress => ({
        stepIndex: s.stepIndex,
        data: s.data,
        completed: s.completed,
        forUserId: s.forUserId,
        createdOrganizationId: s.createdOrganizationId,
        createdOrganizationSlug: s.createdOrganizationSlug,
      }),
      migrate: (persisted, version) =>
        migrateOnboardingProgress(persisted, version) as OnboardingStore,
    },
  ),
);
