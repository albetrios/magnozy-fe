import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  type AppIcon,
  Building,
  Check,
  InstagramGlyph,
  Target,
  User,
  X,
  Zap,
} from '@/shared/icons/index.ts';
import {
  BrandCard,
  BrandHeadline,
  BrandMark,
} from '@/shared/layouts/AuthLayout/index.ts';
import type {
  OnboardingConnection,
  OnboardingGoal,
  OnboardingStep,
} from '@/shared/store/useOnboardingStore/index.ts';

import { asList } from '../../hooks/useOnboardingWizard/index.ts';
import {
  ONBOARDING_KEYS as KEYS,
  ONBOARDING_NS,
  ONBOARDING_TEST_IDS as IDS,
} from '../../onboarding.constants.ts';
import {
  DEFAULT_GOAL,
  GOAL_LOOKS,
  heroTextOf,
  type TrackState,
  trackStateOf,
} from '../../onboarding-flow.ts';

const TRACK: readonly { id: keyof typeof KEYS.panel.track; icon: AppIcon }[] = [
  { id: 'account', icon: User },
  { id: 'connect', icon: InstagramGlyph },
  { id: 'goal', icon: Target },
  { id: 'first', icon: Zap },
];

const ACCESS = [
  { id: 'read', ok: true },
  { id: 'send', ok: true },
  { id: 'post', ok: false },
  { id: 'credentials', ok: false },
] as const;

/**
 * Props for the brand panel's setup companion, which mirrors what the wizard has
 * collected so far.
 */
export interface SetupCompanionProps {
  step: OnboardingStep;
  firstName: string;
  connection: OnboardingConnection | null;
  workspaceName: string;
  goal: OnboardingGoal | null;
}

/**
 * The brand panel's "setup companion" (onboarding.md › Brand panel track; H:3189–3226):
 * "Let's get you live in 2 minutes", the 4-step track, then on step 1 what magnozy can do
 * with access (+ "How to switch"), and from step 2 "Your setup so far" — the account, the
 * workspace line (steps 1–3), the goal chip and, on step 4, the mini automation.
 */
export function SetupCompanion({
  step,
  firstName,
  connection,
  workspaceName,
  goal,
}: SetupCompanionProps) {
  const { t } = useTranslation(ONBOARDING_NS);
  return (
    <div className="auth-brand-body" data-variant="onboarding" data-testid={IDS.panel}>
      <BrandHeadline size="small">
        {t(KEYS.panel.headBefore)}
        <BrandMark tone="butter">{t(KEYS.panel.headMark)}</BrandMark>
        {t(KEYS.panel.headAfter)}
      </BrandHeadline>
      <Track step={step} connected={connection !== null} />
      {step === 'connect' ? (
        <AccessCard />
      ) : (
        <SetupCard
          step={step}
          firstName={firstName}
          connection={connection}
          workspaceName={workspaceName}
          goal={goal}
        />
      )}
    </div>
  );
}

/** The 4-step track: done (check), skipped (its own icon, "Skipped"), current (glow), next. */
function Track({ step, connected }: { step: OnboardingStep; connected: boolean }) {
  const { t } = useTranslation(ONBOARDING_NS);
  const subOf = (state: TrackState) => {
    if (state === 'done') return t(KEYS.panel.done);
    if (state === 'skipped') return t(KEYS.panel.skipped);
    if (state === 'next') return '';
    return step === 'workspace' ? t(KEYS.panel.nowWorkspace) : t(KEYS.panel.now);
  };
  return (
    <ol className="auth-track" aria-label={t(KEYS.panel.trackAria)}>
      {TRACK.map(({ id, icon: Icon }, index) => {
        const state = trackStateOf({ index, step, connected });
        const sub = subOf(state);
        return (
          <li
            key={id}
            data-state={state}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="auth-track-num" aria-hidden="true">
              {state === 'done' ? <Check /> : <Icon />}
            </span>
            <span className="min-w-0">
              <span className="auth-track-label">{t(KEYS.panel.track[id])}</span>
              {sub ? <span className="auth-track-sub">{sub}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Step 1: what magnozy can and cannot do with access, and how to switch to a professional account. */
function AccessCard() {
  const { t } = useTranslation(ONBOARDING_NS);
  const [how, setHow] = useState(false);
  return (
    <BrandCard heading={t(KEYS.panel.access.head)}>
      <ul className="auth-access">
        {ACCESS.map(({ id, ok }) => (
          <li key={id} data-ok={ok}>
            <span aria-hidden="true">{ok ? <Check /> : <X />}</span>
            <span>
              <span className="sr-only">
                {ok ? t(KEYS.panel.access.can) : t(KEYS.panel.access.cannot)}
              </span>
              {t(KEYS.panel.access[id])}
            </span>
          </li>
        ))}
      </ul>
      <div className="auth-access-pro">
        <span>{t(KEYS.panel.access.needsPro)}</span>
        <button
          type="button"
          aria-expanded={how}
          data-testid={IDS.howSwitch}
          onClick={() => setHow((open) => !open)}
          className="auth-panel-link"
        >
          {t(KEYS.panel.access.howSwitch)}
        </button>
      </div>
      {how ? (
        <ol className="auth-access-how">
          {asList(t(KEYS.panel.access.how, { returnObjects: true })).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      ) : null}
    </BrandCard>
  );
}

/** Steps 2–4: "Your setup so far" — the account, the workspace, the goal, the mini automation. */
function SetupCard({
  step,
  firstName,
  connection,
  workspaceName,
  goal,
}: SetupCompanionProps) {
  const { t } = useTranslation(ONBOARDING_NS);
  const template = goal ?? DEFAULT_GOAL;
  const goalLook = goal ? GOAL_LOOKS[goal] : null;
  const GoalIcon = goalLook?.icon;
  let status = t(KEYS.panel.setup.connectLater);
  if (connection && connection.count > 1)
    status = t(KEYS.panel.setup.connectedMany, { count: connection.count });
  else if (connection) status = t(KEYS.panel.setup.connected);

  return (
    <BrandCard heading={t(KEYS.panel.setup.head)}>
      <div className="auth-setup-row">
        <span className="auth-setup-avatar" data-connected={Boolean(connection)}>
          {heroTextOf(connection, firstName)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="auth-setup-handle">
            <span aria-hidden="true" className="auth-brand-glyph">
              <InstagramGlyph />
            </span>
            <span className="truncate">
              {connection?.handle ?? t(KEYS.panel.setup.notConnected)}
            </span>
          </span>
          <span className="auth-setup-sub">{status}</span>
        </span>
      </div>
      {step === 'first' ? null : (
        <div className="auth-setup-line">
          <Building aria-hidden="true" />
          <span>
            {t(KEYS.panel.setup.workspace, {
              name: workspaceName || t(KEYS.panel.setup.notNamed),
            })}
          </span>
        </div>
      )}
      {goal && goalLook && GoalIcon ? (
        <div className="auth-setup-line">
          <span className="auth-goal-chip" data-tone={goalLook.tone}>
            <GoalIcon aria-hidden="true" />
            {t(KEYS.goal.option(goal))}
          </span>
        </div>
      ) : null}
      {step === 'first' ? (
        <div className="auth-setup-auto">
          <span className="auth-chip auth-scene-trigger">
            <Zap aria-hidden="true" />
            {asList(t(KEYS.template(template, 'chain'), { returnObjects: true }))[0]}
          </span>
          <div className="auth-scene-them" data-tone="lilac" data-mini="">
            “{t(KEYS.template(template, 'them'))}”
          </div>
          <div className="auth-scene-reply" data-mini="">
            {t(KEYS.template(template, 'you'))}
          </div>
        </div>
      ) : null}
    </BrandCard>
  );
}
