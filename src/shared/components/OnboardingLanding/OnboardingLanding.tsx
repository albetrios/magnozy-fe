import { useCallback, useEffect, useState } from 'react';

import { Confetti } from '@/shared/components/Confetti/index.ts';
import {
  type OnboardingLanding as Landing,
  useOnboardingStore,
} from '@/shared/store/useOnboardingStore/index.ts';

import { COACH_DELAY_MS } from './coach-marks.ts';
import { CoachMarks } from './CoachMarks.tsx';

/**
 * What the automations list shows right after onboarding (onboarding.md › Exit points), and on
 * "Show me around" (a `welcome` landing): a
 * `live` landing throws confetti and starts the coach marks after 1400ms; a `welcome`
 * landing starts them after 700ms. Read once, then cleared — a reload shows nothing again.
 */
export function OnboardingLanding({ landing }: { landing: Landing }) {
  const [confetti, setConfetti] = useState(landing.kind === 'live');
  const [coach, setCoach] = useState(false);

  useEffect(() => {
    useOnboardingStore.getState().setLanding(null);
    if (landing.kind === 'quiet') return;
    const timer = window.setTimeout(() => setCoach(true), COACH_DELAY_MS[landing.kind]);
    return () => window.clearTimeout(timer);
  }, [landing.kind]);

  const stopConfetti = useCallback(() => setConfetti(false), []);
  const endCoach = useCallback(() => setCoach(false), []);

  return (
    <>
      <Confetti show={confetti} onDone={stopConfetti} />
      {coach ? <CoachMarks onEnd={endCoach} /> : null}
    </>
  );
}
