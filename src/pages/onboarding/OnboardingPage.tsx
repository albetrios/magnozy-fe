import type { UseQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { useConnectFlow } from '@/shared/channel-connect/useConnectFlow/index.ts';
import { QueryBoundary } from '@/shared/components/QueryBoundary/index.ts';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { OnboardingLayout } from '@/shared/layouts/AuthLayout/index.ts';
import {
  type OnboardingStep,
  useOnboardingStore,
} from '@/shared/store/useOnboardingStore/index.ts';

import { ConnectStep } from './components/ConnectStep/index.ts';
import { FirstAutomationStep } from './components/FirstAutomationStep/index.ts';
import { GoalStep } from './components/GoalStep/index.ts';
import { OnboardingCard } from './components/OnboardingCard/index.ts';
import { SetupCompanion } from './components/SetupCompanion/index.ts';
import { WorkspaceStep } from './components/WorkspaceStep/index.ts';
import { useOnboardingWizard } from './hooks/useOnboardingWizard/index.ts';
import {
  ONBOARDING_KEYS as KEYS,
  ONBOARDING_NS,
  ONBOARDING_TEST_IDS as IDS,
  ONBOARDING_TEST_IDS,
} from './onboarding.constants.ts';
import { onboardingStageHref } from './onboarding.search.ts';
import { connectionOf, progressOf, trackIndexOf } from './onboarding-flow.ts';

/** The brand panel's track, in order — the band names the current item. */
const TRACK_LABELS = [
  KEYS.panel.track.account,
  KEYS.panel.track.connect,
  KEYS.panel.track.goal,
  KEYS.panel.track.first,
] as const;

/**
 * /onboarding (L18; onboarding.md, H:3323–3608): one card that walks a new user through
 * Connect Instagram → name the workspace → pick a goal → their first automation, beside the
 * brand panel's setup companion. The page renders the onboarding shell itself — the panel
 * and the band follow the card's step.
 */
export function OnboardingPage() {
  const { t } = useTranslation(ONBOARDING_NS);
  const wizard = useOnboardingWizard();
  const { step, search } = wizard;
  const trackIndex = trackIndexOf(step);
  const createdOrganizationId = useOnboardingStore((s) => s.createdOrganizationId);

  const flow = useConnectFlow({
    search,
    stageHref: (stage) => onboardingStageHref(stage, search.redirect),
    returnTo: () => ({
      organizationSlug: useOnboardingStore.getState().createdOrganizationSlug ?? '',
      returnTo: onboardingStageHref('grant', search.redirect),
      kind: 'connect',
    }),
    // magnozy-be connects for the active team workspace only: make it before Meta's login.
    prepare: async () => {
      await wizard.ensureWorkspace(wizard.defaultName(wizard.firstName));
    },
    ready: wizard.activeReady,
    organizationId: createdOrganizationId,
  });

  const panel = (
    <SetupCompanion
      step={step}
      firstName={wizard.firstName}
      connection={wizard.data.connection}
      workspaceName={wizard.data.workspaceName}
      goal={wizard.goal}
    />
  );
  const band = t(KEYS.band, { n: trackIndex + 1, label: t(TRACK_LABELS[trackIndex]) });

  if (!wizard.contextReady) {
    return (
      <OnboardingLayout panel={panel} band={band}>
        <SessionContextGate
          query={
            wizard.meContextQuery.isPending || wizard.meContextQuery.isError
              ? wizard.meContextQuery
              : wizard.organizationsQuery
          }
        />
      </OnboardingLayout>
    );
  }

  const store = useOnboardingStore.getState();
  const inlineConnect = step === 'connect' && flow.stage !== 'intro';
  // Back shows from step 2, or mid-connect on step 1 (H:3326 `canBack: st > 0 || inl`);
  // the first screen has none.
  let onBack: (() => void) | undefined;
  if (step !== 'connect') onBack = () => store.back();
  else if (inlineConnect) onBack = () => flow.toIntro();
  let onSkip: (() => void) | undefined;
  if (step === 'connect' && !inlineConnect) onSkip = () => wizard.afterConnect(null);
  // Done keeps "Skip for now" in the header (H:3326); the account stays connected.
  else if (step === 'connect' && flow.stage === 'done')
    onSkip = () => wizard.afterConnect(connectionOf(flow));
  else if (step === 'goal')
    onSkip = () => {
      store.patch({ goal: null });
      store.setStepIndex(3);
    };

  return (
    <OnboardingLayout panel={panel} band={band}>
      <div
        data-testid={ONBOARDING_TEST_IDS.page}
        className="flex w-full flex-1 flex-col justify-center"
      >
        <OnboardingCard
          progress={progressOf(step)}
          kicker={t(KEYS.kicker[step])}
          onBack={onBack}
          onSkip={onSkip}
          stepKey={step}
        >
          <SectionErrorBoundary
            key={step}
            title={t(KEYS.kicker[step])}
            testId={IDS.stepError}
          >
            <StepBody step={step} wizard={wizard} flow={flow} />
          </SectionErrorBoundary>
        </OnboardingCard>
      </div>
    </OnboardingLayout>
  );
}

function StepBody({
  step,
  wizard,
  flow,
}: {
  step: OnboardingStep;
  wizard: ReturnType<typeof useOnboardingWizard>;
  flow: ReturnType<typeof useConnectFlow>;
}) {
  const store = useOnboardingStore.getState();
  switch (step) {
    case 'connect':
      return (
        <ConnectStep
          flow={flow}
          firstName={wizard.firstName}
          onContinue={wizard.afterConnect}
        />
      );
    case 'workspace':
      return (
        <WorkspaceStep
          name={wizard.data.workspaceName || wizard.defaultName(wizard.firstName)}
          connection={wizard.data.connection}
          firstName={wizard.firstName}
          joined={Boolean(wizard.joined)}
          busy={wizard.busy === 'workspace'}
          onRename={(workspaceName) => store.patch({ workspaceName })}
          onContinue={() => void wizard.confirmWorkspace()}
        />
      );
    case 'goal':
      return (
        <GoalStep
          goal={wizard.goal}
          onPick={(goal) => store.patch({ goal })}
          onContinue={() => store.setStepIndex(3)}
        />
      );
    case 'first':
      return (
        <FirstAutomationStep
          goal={wizard.goal}
          handle={wizard.data.connection?.handle ?? null}
          busy={wizard.busy === 'workspace' ? null : wizard.busy}
          onGoLive={() => void wizard.exit('live')}
          onEditFirst={() => void wizard.exit('edit')}
          onSkip={() => void wizard.exit('skip')}
        />
      );
  }
}

/**
 * While me/context or the organization list loads: a skeleton, or the load error with a retry
 * in place. It is handed whichever of the two is not ready — a failed organization list (a 429
 * on its refetch) used to leave the card blank with no way on.
 */
function SessionContextGate({ query }: { query: UseQueryResult<unknown> }) {
  const { t } = useTranslation(ONBOARDING_NS);
  return (
    <div
      data-testid={IDS.contextGate}
      data-slot="card"
      className="bg-card mx-auto w-full max-w-[28.75rem] rounded-3xl border p-6"
    >
      <QueryBoundary query={query} errorMessage={t(KEYS.session.loadError)}>
        {() => null}
      </QueryBoundary>
    </div>
  );
}
