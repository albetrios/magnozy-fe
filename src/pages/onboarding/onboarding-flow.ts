import type { Tone } from '@/shared/api/app/app-schema.ts';
import { promisesButton } from '@/shared/app/starter-message.ts';
import { handleOf, pickSummary } from '@/shared/channel-connect/connect-model.ts';
import type { ConnectFlow } from '@/shared/channel-connect/useConnectFlow/index.ts';
import { personLetter } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { type AppIcon, Heart, Mail, Megaphone, Tag } from '@/shared/icons/index.ts';
import {
  ONBOARDING_GOALS,
  type OnboardingConnection,
  type OnboardingGoal,
  type OnboardingStep,
} from '@/shared/store/useOnboardingStore/index.ts';

import type { CreateAutomationBody } from './onboarding.api.ts';
import { WORKSPACE_NAME_MAX } from './onboarding.constants.ts';

/** One goal of the goal step and the template its first automation starts from. */
export interface GoalLook {
  icon: AppIcon;
  tone: Tone;
  /** The builder's picker row a fresh draft opens with (`ORG/automations/new/edit?start=`). */
  startId: string;
  trigger: 'comment' | 'dm_keyword' | 'first_message';
}

/** onboarding.md › Step 3 + Step 4 template table (H:6457–6461). */
export const GOAL_LOOKS: Readonly<Record<OnboardingGoal, GoalLook>> = {
  comments: {
    icon: Megaphone,
    tone: 'lavender',
    startId: 'recipe-link',
    trigger: 'comment',
  },
  email: { icon: Mail, tone: 'butter', startId: 'recipe-email', trigger: 'comment' },
  sell: { icon: Tag, tone: 'mint', startId: 'dm_keyword', trigger: 'dm_keyword' },
  support: {
    icon: Heart,
    tone: 'blush',
    startId: 'first_message',
    trigger: 'first_message',
  },
};

/** A skipped goal step runs on the comments template (onboarding.md › Step 3). */
export const DEFAULT_GOAL: OnboardingGoal = 'comments';

/**
 * Pure: the brand panel's current track item for a card step — account creation counts
 * as done, so step 1 is the 2nd item; steps 2–3 the 3rd; step 4 the 4th (H:6523).
 */
export function trackIndexOf(step: OnboardingStep): 1 | 2 | 3 {
  if (step === 'connect') return 1;
  return step === 'first' ? 3 : 2;
}

/** Pure: the progress bar's value out of 4 — 2 / 3 / 3 / 4 (50 / 75 / 75 / 100%). */
export function progressOf(step: OnboardingStep): number {
  return trackIndexOf(step) + 1;
}

/**
 * Pure: the name a save keeps — trimmed and capped at 40; an empty draft keeps the
 * previous name (no error, onboarding.md › Step 2).
 */
export function savedWorkspaceName(draft: string, previous: string): string {
  const name = draft.trim().slice(0, WORKSPACE_NAME_MAX).trim();
  return name.length > 0 ? name : previous;
}

/**
 * Pure: a made-up workspace name ("{name}'s workspace") that fits the 40 characters a name may
 * have, whatever the language adds around it: the name part gives way.
 */
export function fittedWorkspaceName(
  name: string,
  write: (name: string) => string,
): string {
  const letters = [...name];
  let written = write(name);
  while (written.length > WORKSPACE_NAME_MAX && letters.length > 1) {
    letters.pop();
    written = write(letters.join('').trimEnd());
  }
  return written;
}

/**
 * Pure: the `instagram_handle` magnozy-be stores — lower case, no "@", letters, digits,
 * `.` and `_`, 1–30 (`chk_users_instagram_handle`); `null` when the handle is not one.
 */
export function instagramHandleOf(handle: string): string | null {
  const value = handle.replace(/^@/, '').toLowerCase();
  return /^[a-z0-9._]{1,30}$/.test(value) ? value : null;
}

/** The template copy a body is written with, in the reader's language. */
export interface TemplateCopy {
  name: string;
  you: string;
  freebie: string;
  words: string[];
  /** The builder's starter hello, given only when {@link templateNeedsHello}. */
  hello?: { text: string; button: string };
}

/**
 * Pure: the first automation's create body for a goal. Only what go-live checks is
 * written: one plain text message, the email ask for the email goal, the trigger words, and
 * the hello when the copy brings one ({@link templateNeedsHello}). The template's link buttons are not written —
 * magnozy-be needs a real `https://` address for each, which the user has not given yet.
 * A goal whose words promise that button ({@link templatePromisesButton}) therefore never goes
 * live from here: step 4 offers "Add your link", which opens this draft in the builder (#16).
 */
export function templateBodyOf(
  goal: OnboardingGoal,
  copy: TemplateCopy,
  channelAccountId: string,
): CreateAutomationBody {
  const look = GOAL_LOOKS[goal];
  const anyMessage = look.trigger === 'first_message' || copy.words.length === 0;
  const text = (value: string) => ({ kind: 'text', wait_minutes: 0, text: value });
  const steps =
    goal === 'email'
      ? { email: { on: true, wordings: [copy.you] }, messages: [text(copy.freebie)] }
      : { ...helloStepOf(copy.hello), messages: [text(copy.you)] };
  return {
    name: copy.name,
    trigger_type: look.trigger,
    channel_account_id: channelAccountId,
    target_scope: 'any',
    keywords: anyMessage ? [] : copy.words,
    keyword_match: anyMessage ? 'any' : 'contains',
    // The API types `steps` by its own union; the shape follows magnozy-be's `automation-steps.dto.ts`.
    steps: steps as unknown as CreateAutomationBody['steps'],
  } as CreateAutomationBody;
}

/** Pure: `steps.hello` with one version whose button sends message 1, or nothing. */
function helloStepOf(hello: TemplateCopy['hello']) {
  if (!hello) return {};
  const buttons = [{ title: hello.button, action: 'next' }];
  return { hello: { on: true, versions: [{ text: hello.text, buttons }] } };
}

/**
 * Pure: whether a goal's draft must say hello first (#16): Instagram lets the first message
 * after a comment carry no link, so words that promise a button on a comment start need the
 * hello on before "Add your link" can work. A message start needs none.
 */
export function templateNeedsHello(
  goal: OnboardingGoal,
  copy: Pick<TemplateCopy, 'you' | 'freebie'>,
): boolean {
  return GOAL_LOOKS[goal].trigger === 'comment' && templatePromisesButton(goal, copy);
}

/**
 * Pure: whether the words {@link templateBodyOf} writes for a goal promise a button, which its
 * body never has (#16) — read from the copy, not from a list of goals.
 */
export function templatePromisesButton(
  goal: OnboardingGoal,
  copy: Pick<TemplateCopy, 'you' | 'freebie'>,
): boolean {
  const written = goal === 'email' ? [copy.you, copy.freebie] : [copy.you];
  return written.some(promisesButton);
}

/** Pure: one idempotency key per workspace, goal and account — a retried Go live reuses the automation. */
export function automationKeyOf(
  organizationId: string,
  goal: OnboardingGoal,
  channelAccountId: string,
): string {
  return `onboarding-automation:${organizationId}:${goal}:${channelAccountId}`;
}

/** Pure: what the connect result hands to the workspace step. */
export function connectionOf(flow: ConnectFlow): OnboardingConnection | null {
  const { added } = pickSummary(flow.picked);
  const first = added[0];
  if (!first) return null;
  return {
    channelAccountId: first.channelAccountId,
    handle: handleOf({
      username: first.handle,
      providerAccountId: first.providerAccountId,
    }),
    count: added.length,
  };
}

/** Pure: the goal an arrow key moves to (wraps; RTL flips left / right). */
export function goalByKey(
  current: OnboardingGoal | null,
  key: string,
  rtl: boolean,
): OnboardingGoal | null {
  const forward = ['ArrowDown', rtl ? 'ArrowLeft' : 'ArrowRight'];
  const backward = ['ArrowUp', rtl ? 'ArrowRight' : 'ArrowLeft'];
  let step = 0;
  if (forward.includes(key)) step = 1;
  else if (backward.includes(key)) step = -1;
  if (step === 0) return null;
  const count = ONBOARDING_GOALS.length;
  const index = current ? ONBOARDING_GOALS.indexOf(current) : -1;
  return ONBOARDING_GOALS[(index + step + count) % count] ?? null;
}

/** Pure: the hero avatar's letters — the handle's first two, "+n" for several, else the first name's initial. */
export function heroTextOf(
  connection: OnboardingConnection | null,
  firstName: string,
): string {
  if (connection) {
    return connection.count > 1
      ? `+${connection.count}`
      : connection.handle.replace(/^@/, '').slice(0, 2).toUpperCase();
  }
  return personLetter(firstName) || '·';
}

/** A brand panel track item's state: `skipped` is Connect Instagram passed with no account. */
export type TrackState = 'done' | 'skipped' | 'current' | 'next';

/** The track item Connect Instagram sits at (`trackIndexOf('connect')`). */
const CONNECT_TRACK_INDEX = 1;

/**
 * Pure: a track item's state for the card step. A step behind the current one is
 * done, except Connect Instagram left with no account connected ("Skip for now"):
 * that one is skipped, so the track never ticks an Instagram the setup card calls
 * "not connected". A skipped goal stays done — it runs on the comments template.
 */
export function trackStateOf({
  index,
  step,
  connected,
}: {
  index: number;
  step: OnboardingStep;
  connected: boolean;
}): TrackState {
  const current = trackIndexOf(step);
  if (index < current)
    return index === CONNECT_TRACK_INDEX && !connected ? 'skipped' : 'done';
  return index === current ? 'current' : 'next';
}
