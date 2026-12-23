import { useEffect } from 'react';

import { prefersReducedMotion } from '@/lib/animations/index.ts';
import { MOTION_MS } from '@/lib/animations/motion-durations.ts';
import { cn } from '@/lib/utils.ts';

/**
 * The pieces: literal classes (Tailwind sees every one), brand pastels only,
 * spread across the inline axis with staggered delays. Logical `start-*`
 * keeps the spread mirror-correct.
 */
const PIECES = [
  'start-[6%] bg-tone-lavender delay-0',
  'start-[14%] bg-tone-mint delay-75',
  'start-[22%] bg-tone-butter delay-150',
  'start-[30%] bg-tone-blush delay-100',
  'start-[38%] bg-tone-sky delay-200',
  'start-[46%] bg-tone-lavender delay-300',
  'start-[54%] bg-tone-mint delay-50',
  'start-[62%] bg-tone-butter delay-250',
  'start-[70%] bg-tone-blush delay-150',
  'start-[78%] bg-tone-sky delay-75',
  'start-[86%] bg-tone-lavender delay-200',
  'start-[94%] bg-tone-mint delay-100',
] as const;

/**
 * A one-shot celebration layer (launch KICKOFF §3.5 — first automation live,
 * onboarding done). Mount it while `show` is true; it calls `onDone` when
 * its run ends: 2000ms of falling brand-pastel pieces, or — under reduced
 * motion (OS or the in-app switch) — a still 🎉 for 1400ms. Decorative:
 * hidden from assistive tech; announce the success in words elsewhere.
 */
export function Confetti({ show, onDone }: { show: boolean; onDone?: () => void }) {
  const still = show && prefersReducedMotion();

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(
      () => onDone?.(),
      still ? MOTION_MS.confettiStill : MOTION_MS.confetti,
    );
    return () => clearTimeout(timer);
  }, [show, still, onDone]);

  if (!show) return null;

  return (
    <div
      aria-hidden="true"
      data-slot="confetti"
      data-variant={still ? 'still' : 'fall'}
      data-testid="confetti"
      className="z-celebration pointer-events-none fixed inset-0 overflow-hidden"
    >
      {still ? (
        <span className="animate-confetti-still absolute start-1/2 top-1/3 -translate-x-1/2 text-6xl rtl:translate-x-1/2">
          🎉
        </span>
      ) : (
        PIECES.map((piece) => (
          <span
            key={piece}
            className={cn(
              'animate-confetti-fall absolute top-0 h-3 w-2 rounded-xs',
              piece,
            )}
          />
        ))
      )}
    </div>
  );
}
