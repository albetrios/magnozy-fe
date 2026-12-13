import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { pickSummary } from '@/shared/channel-connect/connect-model.ts';
import { ConnectStages } from '@/shared/channel-connect/ConnectStages.tsx';
import type { ConnectFlow } from '@/shared/channel-connect/useConnectFlow/index.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { Check, Clock, Eye, InstagramMark, Lock } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import type { OnboardingConnection } from '@/shared/store/useOnboardingStore/index.ts';

import { asList } from '../../hooks/useOnboardingWizard/index.ts';
import {
  ONBOARDING_KEYS as KEYS,
  ONBOARDING_NS,
  ONBOARDING_TEST_IDS as IDS,
  ONBOARDING_TIMING_MS,
} from '../../onboarding.constants.ts';
import { connectionOf } from '../../onboarding-flow.ts';
import { StepActions } from '../StepActions/index.ts';

const PROMISES = [
  { id: 'lock', icon: Lock, tone: 'lavender' },
  { id: 'eye', icon: Eye, tone: 'mint' },
  { id: 'clock', icon: Clock, tone: 'butter' },
] as const;

/**
 * Props for the onboarding wizard's Connect Instagram step: the connect flow and the
 * hand-off to the workspace step.
 */
export interface ConnectStepProps {
  flow: ConnectFlow;
  firstName: string;
  /** The connect result (or `null`) moves the card to the workspace step. */
  onContinue: (connection: OnboardingConnection | null) => void;
}

/**
 * Step 1 — Connect Instagram (onboarding.md › Step 1; H:3333–3349): the tilted Instagram
 * tile, the heading, three promises, what Instagram will ask, the butter CTA, "Why do I
 * need this?" and "Use a different account". After Meta's return the connect stages run
 * inline in the card (the sheet's own stages, inline variant); an account Meta shared
 * alone moves on by itself after 1500ms unless the result is hovered or focused.
 */
export function ConnectStep({ flow, firstName, onContinue }: ConnectStepProps) {
  const { t } = useTranslation(ONBOARDING_NS);
  const [why, setWhy] = useState(false);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const inline = flow.stage !== 'intro';
  const added = pickSummary(flow.picked).added.length;
  const canAuto = flow.stage === 'done' && added === 1 && !flow.chose;
  const [auto, setAuto] = useState(true);
  const advance = () => onContinue(connectionOf(flow));

  // Initial focus: "Continue to Instagram" (onboarding.md › Keyboard + focus).
  useEffect(() => {
    if (!inline) ctaRef.current?.focus({ preventScroll: true });
  }, [inline]);

  useEffect(() => {
    if (!(canAuto && auto)) return;
    const timer = window.setTimeout(advance, ONBOARDING_TIMING_MS.autoContinue);
    return () => window.clearTimeout(timer);
    // `advance` reads the flow at fire time; the timer restarts only on these.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAuto, auto]);

  if (inline) {
    return (
      <ConnectStages
        flow={flow}
        onDifferentLogin={() => void flow.start()}
        onOpen={advance}
        onClose={advance}
        inline={{
          continueLabel: t(KEYS.continue),
          backLabel: t(KEYS.back),
          onHold: () => setAuto(false),
          status:
            canAuto && auto ? (
              <div
                role="status"
                data-testid={IDS.connectAuto}
                className="text-muted-foreground flex flex-col items-center gap-2 font-mono text-[0.71875rem]"
              >
                {t(KEYS.connect.auto)}
                <span className="bg-muted block h-1 w-30 overflow-hidden rounded-xs">
                  <span className="auth-auto-bar" />
                </span>
              </div>
            ) : null,
        }}
      />
    );
  }

  const perms = asList(t(KEYS.connect.perms, { returnObjects: true }));
  return (
    <div className="flex flex-1 flex-col" data-onboarding-step="connect">
      <span
        aria-hidden
        data-slot="tile"
        className="bg-card text-mark-instagram border-hard flex size-14.5 flex-none -rotate-6 items-center justify-center rounded-xl border-[1.5px] [&_svg]:size-7.5"
      >
        <InstagramMark />
      </span>
      <h1
        id="onboarding-step-heading"
        className="font-heading mt-5 text-[clamp(1.625rem,4vw,2rem)] leading-[1.08] font-extrabold tracking-[-0.04em] text-balance"
      >
        {t(KEYS.connect.h1, { firstName })}
      </h1>
      <p className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-normal">
        {t(KEYS.connect.body)}
      </p>
      <ul className="mt-4.5 flex flex-col gap-2.5">
        {PROMISES.map(({ id, icon: Icon, tone }) => (
          <li key={id} className="flex items-center gap-3 text-sm font-semibold">
            <span
              aria-hidden
              className={`flex size-7.5 flex-none items-center justify-center rounded-md ${TONE_CLASSES[tone].surface}`}
            >
              <Icon className="size-3.75" />
            </span>
            {t(KEYS.connect.promises[id])}
          </li>
        ))}
      </ul>
      {/* Phone only (H:771): from 900px the brand panel lists what meepzo can do. */}
      <div className="bg-background mt-4.5 rounded-xl border px-4 py-3 min-[900px]:hidden">
        <p className="text-muted-foreground font-mono text-[0.65625rem] font-medium tracking-[.08em] uppercase">
          {t(KEYS.connect.permsHead)}
        </p>
        <ul>
          {perms.map((line) => (
            <li
              key={line}
              className="flex items-center gap-2.5 pt-1.5 text-[0.84375rem] leading-snug"
            >
              <span
                aria-hidden
                data-slot="pill"
                className="bg-success-tint text-success flex size-5 flex-none items-center justify-center rounded-full"
              >
                <Check className="size-3" />
              </span>
              {line}
            </li>
          ))}
        </ul>
      </div>
      <StepActions>
        <button
          data-slot="button"
          ref={ctaRef}
          type="button"
          data-testid={IDS.connectCta}
          aria-disabled={flow.going}
          onClick={() => (flow.going ? undefined : void flow.start())}
          className="bg-tone-butter text-tone-butter-foreground border-hard focus-visible:outline-link focus-visible:bg-tone-butter! focus-visible:text-tone-butter-foreground! flex min-h-13 w-full items-center justify-center gap-2.5 rounded-lg border-[1.5px] px-4.5 text-[0.9375rem] font-bold shadow-(--elevation-hard) focus-visible:outline-2 focus-visible:outline-offset-3 aria-disabled:cursor-progress"
        >
          {flow.going ? (
            <Spinner aria-hidden className="size-4" />
          ) : (
            <span
              aria-hidden
              className="bg-background text-mark-instagram flex size-6 items-center justify-center rounded-sm [&_svg]:size-4"
            >
              <InstagramMark />
            </span>
          )}
          <span aria-live="polite">
            {flow.going ? t(KEYS.connect.ctaBusy) : t(KEYS.connect.cta)}
          </span>
        </button>
        <div className="flex flex-wrap justify-center gap-x-4">
          <button
            data-slot="button"
            type="button"
            aria-expanded={why}
            data-testid={IDS.why}
            onClick={() => setWhy((open) => !open)}
            className="text-link hover:text-link-hover min-h-9 px-1 text-[0.84375rem] font-semibold underline decoration-[1.5px] underline-offset-3 hover:decoration-2"
          >
            {t(KEYS.connect.why)}
          </button>
          <button
            data-slot="button"
            type="button"
            data-testid={IDS.otherAccount}
            disabled={flow.going}
            onClick={() => {
              notify.info(t(KEYS.connect.otherToast));
              void flow.start();
            }}
            className="text-link hover:text-link-hover min-h-9 px-1 text-[0.84375rem] font-semibold underline decoration-[1.5px] underline-offset-3 hover:decoration-2"
          >
            {t(KEYS.connect.other)}
          </button>
        </div>
        {why ? (
          <p className="bg-muted animate-fade rounded-lg px-4 py-3 text-[0.84375rem] leading-normal">
            {t(KEYS.connect.whyBody)}
          </p>
        ) : null}
      </StepActions>
    </div>
  );
}
