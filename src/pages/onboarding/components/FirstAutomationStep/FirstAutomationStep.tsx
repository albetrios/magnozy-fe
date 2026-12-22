import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { InstagramGlyph, LinkIcon, Zap } from '@/shared/icons/index.ts';
import type { OnboardingGoal } from '@/shared/store/useOnboardingStore/index.ts';

import { asList } from '../../hooks/useOnboardingWizard/index.ts';
import {
  ONBOARDING_KEYS as KEYS,
  ONBOARDING_NS,
  ONBOARDING_TEST_IDS as IDS,
} from '../../onboarding.constants.ts';
import {
  DEFAULT_GOAL,
  GOAL_LOOKS,
  templatePromisesButton,
} from '../../onboarding-flow.ts';
import { StepActions } from '../StepActions/index.ts';

/**
 * Props for the onboarding wizard's last step, which offers the first automation built
 * from the picked goal (go live or add its link, edit first, or skip).
 */
export interface FirstAutomationStepProps {
  /** The picked goal; `null` (skipped) runs on the comments template. */
  goal: OnboardingGoal | null;
  /** The account it runs on ("@handle"), or `null` before one is connected. */
  handle: string | null;
  busy: 'live' | 'edit' | 'skip' | null;
  onGoLive: () => void;
  onEditFirst: () => void;
  onSkip: () => void;
}

/**
 * Step 4 — First automation (onboarding.md › Step 4; H:3595–3608): the heading, the
 * template card (tilted sticker, name, chain chips; the "them" bubble and the reply on the
 * goal's tint; "On {handle} · word: …"), the butter "Go live", then "Edit it first" and
 * "Skip for now". A reply that promises a button has none yet, so it cannot go live from here:
 * its one button is "Add your link", which opens the draft in the builder (#16).
 */
export function FirstAutomationStep({
  goal,
  handle,
  busy,
  onGoLive,
  onEditFirst,
  onSkip,
}: FirstAutomationStepProps) {
  const { t } = useTranslation(ONBOARDING_NS);
  const template = goal ?? DEFAULT_GOAL;
  const look = GOAL_LOOKS[template];
  const Icon = look.icon;
  const tone = TONE_CLASSES[look.tone];
  const chain = asList(t(KEYS.template(template, 'chain'), { returnObjects: true }));
  const words = asList(t(KEYS.template(template, 'words'), { returnObjects: true }));
  const account = handle ?? t(KEYS.first.noAccount);
  const working = busy !== null;
  const needsLink = templatePromisesButton(template, {
    you: t(KEYS.template(template, 'you')),
    freebie: t(KEYS.template(template, 'freebie')),
  });
  const sub = needsLink
    ? { goal: KEYS.first.subGoalLink, generic: KEYS.first.subGenericLink }
    : { goal: KEYS.first.subGoal, generic: KEYS.first.subGeneric };
  const primary = needsLink
    ? {
        testId: IDS.addLink,
        busy: busy === 'edit',
        icon: LinkIcon,
        label: KEYS.first.addLink,
        run: onEditFirst,
      }
    : {
        testId: IDS.goLive,
        busy: busy === 'live',
        icon: Zap,
        label: KEYS.first.goLive,
        run: onGoLive,
      };

  return (
    <div className="flex flex-1 flex-col" data-onboarding-step="first">
      <h1
        id="onboarding-step-heading"
        className="font-heading text-[clamp(1.625rem,4vw,2rem)] leading-[1.08] font-extrabold tracking-[-0.04em] text-balance"
      >
        {t(KEYS.first.h1)}
      </h1>
      <p className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-normal">
        {goal
          ? t(sub.goal, { goal: t(KEYS.goal.option(goal)).toLowerCase() })
          : t(sub.generic)}
      </p>
      <div
        data-slot="card"
        className="bg-card border-hard mt-4.5 rounded-xl border-[1.5px] p-4"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className={`flex size-10 flex-none -rotate-5 items-center justify-center rounded-lg ${tone.surface}`}
          >
            <Icon className="size-4.5" />
          </span>
          <span className="min-w-0">
            <span className="block text-[0.9375rem] leading-tight font-bold">
              {t(KEYS.template(template, 'name'))}
            </span>
            <span className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-1 text-xs font-semibold">
              {chain.map((part, index) => (
                <Fragment key={part}>
                  {index > 0 ? (
                    <span aria-hidden className="rtl:-scale-x-100">
                      {t(KEYS.first.chainJoin)}
                    </span>
                  ) : null}
                  <span className="bg-muted rounded-sm px-1.5 py-0.5">{part}</span>
                </Fragment>
              ))}
            </span>
          </span>
        </div>
        <div className={`mt-4 flex flex-col gap-1.5 rounded-lg p-3 ${tone.bg}`}>
          <span className="bg-background text-foreground max-w-[86%] self-start rounded-lg rounded-es-xs px-3 py-1 text-[0.8125rem] leading-snug shadow-(--elevation-close)">
            {t(KEYS.template(template, 'them'))}
          </span>
          {/* The DM-out violet (H:3605, #7A5CFF → #B45CFF) in both modes, from the Meta marks. */}
          <span className="text-night-foreground to-mark-messenger max-w-[86%] self-end rounded-lg rounded-ee-xs bg-linear-135 from-[color-mix(in_oklch,var(--color-mark-messenger),var(--color-mark-facebook))] px-3 py-1 text-[0.8125rem] leading-snug shadow-(--elevation-close)">
            {t(KEYS.template(template, 'you'))}
          </span>
        </div>
        <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-[0.78125rem]">
          <InstagramGlyph aria-hidden className="text-mark-instagram size-3.5" />
          {words.length > 0
            ? t(KEYS.first.on, { handle: account, words: words.join(', ') })
            : t(KEYS.first.onAny, { handle: account })}
        </p>
      </div>
      <StepActions>
        <button
          data-slot="button"
          type="button"
          data-testid={primary.testId}
          aria-disabled={working}
          aria-busy={primary.busy}
          onClick={() => (working ? undefined : primary.run())}
          className="bg-tone-butter text-tone-butter-foreground border-hard focus-visible:outline-link focus-visible:bg-tone-butter! focus-visible:text-tone-butter-foreground! flex min-h-13 w-full items-center justify-center gap-2 rounded-lg border-[1.5px] px-4 text-[0.9375rem] font-bold shadow-(--elevation-hard) focus-visible:outline-2 focus-visible:outline-offset-3 aria-disabled:cursor-progress"
        >
          {primary.busy ? (
            <Spinner aria-hidden className="size-4" />
          ) : (
            <primary.icon aria-hidden className="size-4.25" />
          )}
          {t(primary.label)}
        </button>
        <div className="flex justify-center gap-1">
          {needsLink ? null : (
            <button
              data-slot="button"
              type="button"
              data-testid={IDS.editFirst}
              aria-disabled={working}
              onClick={() => (working ? undefined : onEditFirst())}
              className="text-muted-foreground hover:text-foreground focus-visible:outline-ring flex min-h-10 items-center gap-1.5 rounded-md px-3 text-[0.84375rem] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {busy === 'edit' ? <Spinner aria-hidden className="size-3.5" /> : null}
              {t(KEYS.first.editFirst)}
            </button>
          )}
          <button
            data-slot="button"
            type="button"
            data-testid={IDS.skipFinal}
            aria-disabled={working}
            onClick={() => (working ? undefined : onSkip())}
            className="text-muted-foreground hover:text-foreground focus-visible:outline-ring flex min-h-10 items-center gap-1.5 rounded-md px-3 text-[0.84375rem] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {busy === 'skip' ? <Spinner aria-hidden className="size-3.5" /> : null}
            {t(KEYS.skip)}
          </button>
        </div>
      </StepActions>
    </div>
  );
}
