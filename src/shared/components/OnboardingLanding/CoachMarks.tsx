import './onboarding-landing.css';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  Popover,
  PopoverAnchor,
  PopoverArrow,
  PopoverContent,
} from '@/shared/components/ui/popover.tsx';

import {
  COACH_TEST_IDS,
  COACH_TIPS,
  coachSideOf,
  coachTargetOf,
  nextCoachIndex,
} from './coach-marks.ts';

/** The `onboarding` namespace's coach keys — declared here: shared code never imports a page's constants. */
const KEYS = {
  aria: 'coach.aria',
  tip: 'coach.tip',
  skip: 'coach.skip',
  next: 'coach.next',
  done: 'coach.done',
  title: (id: string) => `coach.${id}.title`,
  body: (id: string) => `coach.${id}.body`,
} as const;

/** Pure: the layout tick after a resize. */
const nextTick = (tick: number) => tick + 1;

const targetAt = (index: number) => {
  const tip = COACH_TIPS[index];
  return tip ? coachTargetOf(tip.targets) : null;
};

/**
 * The coach marks (onboarding.md › Popups, D49): four tips, one at a time, each anchored to a
 * shell control with a highlight ring. Focus lands on "Next"; Esc, "Skip tour" or the last
 * "Got it" end the tour, and focus goes back to where it was.
 */
export function CoachMarks({ onEnd }: { onEnd: () => void }) {
  const { t } = useTranslation(I18N_NAMESPACES.onboarding);
  const [index, setIndex] = useState(() =>
    nextCoachIndex(0, (i) => targetAt(i) !== null),
  );
  const returnFocus = useRef<Element | null>(
    typeof document === 'undefined' ? null : document.activeElement,
  );
  const nextRef = useRef<HTMLButtonElement>(null);
  // Bumped on resize: crossing a breakpoint swaps the shell's control (top bar ↔ dock), so the
  // tip re-finds its target instead of staying pinned to the hidden copy (H:6501 re-syncs too).
  const [layoutTick, setLayoutTick] = useState(0);
  useEffect(() => {
    let frame = 0;
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setLayoutTick(nextTick));
    };
    window.addEventListener('resize', sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', sync);
    };
  }, []);
  const tip = COACH_TIPS[index];
  // The target is read from the page each render: the shell owns it, not this tour.
  const target = index >= 0 ? targetAt(index) : null;

  // Mark the target for the ring and keep it in view; a target gone since is skipped.
  useEffect(() => {
    if (index < 0) return;
    const element = targetAt(index);
    if (!element) {
      const timer = window.setTimeout(() =>
        setIndex(nextCoachIndex(index + 1, (i) => targetAt(i) !== null)),
      );
      return () => window.clearTimeout(timer);
    }
    element.setAttribute('data-coach-target', '');
    element.scrollIntoView?.({ block: 'nearest' });
    return () => element.removeAttribute('data-coach-target');
  }, [index, layoutTick]);

  const ended = index < 0 || !tip;
  useEffect(() => {
    if (!ended) return;
    onEnd();
    if (returnFocus.current instanceof HTMLElement) returnFocus.current.focus();
  }, [ended, onEnd]);

  if (ended || !target) return null;

  const count = COACH_TIPS.length;
  const last = nextCoachIndex(index + 1, (i) => targetAt(i) !== null) < 0;
  const end = () => setIndex(-1);
  const next = () => setIndex(nextCoachIndex(index + 1, (i) => targetAt(i) !== null));
  const position = { n: index + 1, count };
  const side = coachSideOf(target.getBoundingClientRect(), window.innerHeight);

  return (
    <Popover open modal={false} onOpenChange={(open) => !open && end()}>
      {/* Keyed by the element: a re-found target (after a resize) re-anchors the popover. */}
      <PopoverAnchor key={`${index}-${layoutTick}`} virtualRef={{ current: target }} />
      <PopoverContent
        side={side}
        align="start"
        sideOffset={14}
        collisionPadding={12}
        // Radix gives the content `role="dialog"` itself.
        aria-label={t(KEYS.aria, position)}
        data-testid={COACH_TEST_IDS.popover}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          nextRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        // H:6606: the tip is the night ink card (#1E1730), 16px padding; on a phone it spans the
        // screen between 16px edges with 44px buttons (H:1635–1636).
        className="bg-night text-night-foreground border-night-foreground/16 z-coach-tip w-[calc(100vw-2rem)] rounded-xl p-4 shadow-(--elevation-dialog) md:w-75"
      >
        <PopoverArrow width={14} height={7} className="fill-night" />
        <p className="text-tone-lavender font-mono text-[0.6875rem] tracking-[.08em] uppercase">
          {t(KEYS.tip, position)}
        </p>
        <h2 className="font-heading mt-1 text-[1.0625rem] font-extrabold tracking-[-0.02em]">
          {t(KEYS.title(tip.id))}
        </h2>
        <p className="text-night-foreground/78 mt-1 text-[0.84375rem] leading-snug">
          {t(KEYS.body(tip.id))}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            data-slot="button"
            type="button"
            onClick={end}
            data-testid={COACH_TEST_IDS.skip}
            className="text-night-foreground/72 hover:text-night-foreground focus-visible:outline-ring min-h-11 rounded-sm text-[0.8125rem] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 md:min-h-8"
          >
            {t(KEYS.skip)}
          </button>
          <Button
            ref={nextRef}
            type="button"
            size="sm"
            onClick={last ? end : next}
            data-testid={COACH_TEST_IDS.next}
            // onboarding.md › Popups (H:3069): "Next" / "Got it" filled in the primary ink, no
            // border, radius 10px, 32px tall, a hard 2px shadow — and it keeps that look under
            // keyboard focus (it opens focused), with the ring for the cue.
            className="bg-primary text-primary-foreground focus-visible:bg-primary! focus-visible:text-primary-foreground! focus-visible:outline-tone-lavender min-h-11 rounded-lg border-0 px-4 text-[0.8125rem] font-semibold shadow-[2px_2px_0_oklch(0_0_0)] hover:brightness-115 focus-visible:outline-2 focus-visible:outline-offset-2 md:min-h-8"
          >
            {t(last ? KEYS.done : KEYS.next)}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
