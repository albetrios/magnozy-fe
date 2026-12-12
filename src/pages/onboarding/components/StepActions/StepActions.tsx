import type { ReactNode } from 'react';

/**
 * A step's action bar (onboarding.md › Card: "scrolling body, sticky action bar"): right under
 * the step's content, and pinned to the card's bottom when the step is taller than the card,
 * so the step's main action never scrolls away; below 768px over a hairline at the card's
 * bottom, with the safe-area inset.
 */
export function StepActions({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="onboarding-actions"
      className="bg-card sticky -bottom-5 z-10 flex flex-col gap-2 self-stretch pt-5 max-md:-mx-4 max-md:mt-auto max-md:border-t max-md:px-4 max-md:pt-3 max-md:pb-[calc(1rem+env(safe-area-inset-bottom,0rem))] md:-bottom-6 md:-mb-6 md:pb-6"
    >
      {children}
    </div>
  );
}
