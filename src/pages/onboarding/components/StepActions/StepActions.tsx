import type { ReactNode } from 'react';

/**
 * A step's action bar (onboarding.md › Card): under the step's content on wide screens;
 * below 768px it sticks to the card's bottom over a hairline, with the safe-area inset.
 */
export function StepActions({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="onboarding-actions"
      className="bg-card mt-auto flex flex-col gap-2 pt-5 max-md:sticky max-md:-bottom-5 max-md:z-10 max-md:-mx-4 max-md:border-t max-md:px-4 max-md:pt-3 max-md:pb-[calc(1rem+env(safe-area-inset-bottom,0rem))]"
    >
      {children}
    </div>
  );
}
