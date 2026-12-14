import { type KeyboardEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Target } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import {
  ONBOARDING_GOALS,
  type OnboardingGoal,
} from '@/shared/store/useOnboardingStore/index.ts';

import {
  ONBOARDING_KEYS as KEYS,
  ONBOARDING_NS,
  ONBOARDING_TEST_IDS as IDS,
} from '../../onboarding.constants.ts';
import { GOAL_LOOKS, goalByKey } from '../../onboarding-flow.ts';
import { StepActions } from '../StepActions/index.ts';

/**
 * Props for the onboarding wizard's goal step: the picked goal and its pick and continue
 * handlers.
 */
export interface GoalStepProps {
  goal: OnboardingGoal | null;
  onPick: (goal: OnboardingGoal) => void;
  onContinue: () => void;
}

/**
 * Step 3 — Goal (onboarding.md › Step 3; H:3584–3591): the lilac target tile, the heading,
 * a radio group of four goals (2 columns, 1 column ≤ 380px), Continue. Continue without a
 * goal looks disabled, stays focusable (`aria-disabled`) and says "Pick a goal, or use
 * Skip". Selected: 1px ink edge on the soft primary (reading/B O6).
 */
export function GoalStep({ goal, onPick, onContinue }: GoalStepProps) {
  const { t } = useTranslation(ONBOARDING_NS);
  const groupRef = useRef<HTMLDivElement>(null);
  const off = goal === null;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const next = goalByKey(goal, event.key, rtl);
    if (!next) return;
    event.preventDefault();
    onPick(next);
    groupRef.current?.querySelector<HTMLInputElement>(`[data-goal="${next}"]`)?.focus();
  };

  return (
    <div className="flex flex-1 flex-col" data-onboarding-step="goal">
      <span
        aria-hidden
        className="bg-tone-lavender text-tone-lavender-foreground flex size-14.5 flex-none -rotate-6 items-center justify-center rounded-xl"
      >
        <Target className="size-6" />
      </span>
      <h1
        id="onboarding-step-heading"
        className="font-heading mt-5 text-[clamp(1.625rem,4vw,2rem)] leading-[1.08] font-extrabold tracking-[-0.04em] text-balance"
      >
        {t(KEYS.goal.h1)}
      </h1>
      <p className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-normal">
        {t(KEYS.goal.sub)}
      </p>
      <div
        ref={groupRef}
        role="radiogroup"
        tabIndex={-1}
        aria-label={t(KEYS.goal.groupAria)}
        onKeyDown={onKeyDown}
        className="mt-5 grid grid-cols-2 gap-2 max-[23.75rem]:grid-cols-1"
      >
        {ONBOARDING_GOALS.map((id, index) => {
          const look = GOAL_LOOKS[id];
          const Icon = look.icon;
          const on = goal === id;
          return (
            <label
              data-slot="button"
              key={id}
              className={cn(
                'bg-card hover:border-foreground has-[:focus-visible]:outline-ring flex min-h-14 w-full cursor-pointer items-center gap-2.5 rounded-lg border-[1.5px] px-3 py-2 text-start text-sm leading-tight font-bold transition-[border-color,background-color] duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2',
                on &&
                  'border-brand-mark-strong bg-tone-lavender/45 dark:bg-tone-lavender',
              )}
            >
              {/* The native radio holds the state; the label around it is the visual card.
                  (This comment leads the label on purpose: jsx-a11y 6.10's
                  label-has-associated-control crashes on a label whose first child is an element.) */}
              <input
                type="radio"
                name="onboarding-goal"
                value={id}
                checked={on}
                tabIndex={on || (off && index === 0) ? 0 : -1}
                data-goal={id}
                data-testid={IDS.goal(id)}
                onChange={() => onPick(id)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={`flex size-7.5 flex-none items-center justify-center rounded-md ${TONE_CLASSES[look.tone].surface}`}
              >
                <Icon className="size-3.75" />
              </span>
              <span className="min-w-0">{t(KEYS.goal.option(id))}</span>
            </label>
          );
        })}
      </div>
      <StepActions>
        <button
          data-slot="button"
          type="button"
          data-testid={IDS.continue}
          aria-disabled={off}
          onClick={() => (off ? notify.info(t(KEYS.goal.toast)) : onContinue())}
          className="bg-primary text-primary-foreground aria-disabled:bg-muted aria-disabled:text-muted-foreground focus-visible:outline-ring flex min-h-13 w-full items-center justify-center rounded-lg text-[0.9375rem] font-bold hover:brightness-115 focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-not-allowed aria-disabled:hover:brightness-100"
        >
          {t(KEYS.continue)}
        </button>
      </StepActions>
    </div>
  );
}
