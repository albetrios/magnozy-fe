import { type ReactNode, useId } from 'react';

import { BUILDER_TEST_IDS as IDS } from '../../edit.constants.ts';
import { type BuilderStep, STEP_ICON } from '../../edit.rail.ts';

/** Pointer entered a section — the preview follows it (L28). */
export type SectionHover = (step: BuilderStep | 'trigger') => void;

/**
 * Props for the builder's section frame: the step it belongs to, its icon, title, help,
 * action and content.
 */
export interface SectionShellProps {
  step: BuilderStep | 'trigger';
  /** Defaults to the step's rail icon. */
  icon?: ReactNode;
  title: string;
  help?: ReactNode;
  /** A switch or button at the title's end. */
  action?: ReactNode;
  children?: ReactNode;
  /** Pointer entered the section — the preview follows it (L28). */
  onHover?: SectionHover;
}

/**
 * One builder section on the timeline (automation-builder.md › Timeline body): a 36px butter
 * tile on a 2px rail, the title and help, then the section's card. `data-step` feeds the
 * scroll-spy and the rail jumps.
 */
export function SectionShell({
  step,
  icon,
  title,
  help,
  action,
  children,
  onHover,
}: SectionShellProps) {
  const titleId = useId();
  const StepIcon = step === 'trigger' ? null : STEP_ICON[step];
  return (
    <section
      data-step={step}
      data-testid={IDS.section(step)}
      aria-labelledby={titleId}
      onPointerEnter={() => onHover?.(step)}
      // Typing in a section moves the preview too (editing messages shows the DM thread).
      onFocus={() => onHover?.(step)}
      className="before:bg-border relative scroll-mt-4 ps-12 pb-8 before:absolute before:start-4.25 before:top-10 before:bottom-0 before:w-0.5 last:before:hidden"
    >
      <span
        aria-hidden
        className="bg-tone-butter text-tone-butter-foreground absolute start-0 top-0 flex size-9 items-center justify-center rounded-xl [&_svg]:size-4.5"
      >
        {icon ?? (StepIcon ? <StepIcon /> : null)}
      </span>
      <div className="flex min-h-9 items-center gap-3">
        <h3 id={titleId} className="flex-1 text-[0.9375rem] leading-tight font-bold">
          {title}
        </h3>
        {action}
      </div>
      {help ? (
        <p className="text-muted-foreground mt-1 text-[0.8125rem] leading-snug">{help}</p>
      ) : null}
      {children ? <div className="mt-3 flex flex-col gap-3">{children}</div> : null}
    </section>
  );
}
