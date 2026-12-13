import { type ReactNode, useId } from 'react';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip.tsx';
import { Info } from '@/shared/icons/index.ts';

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
  /** A small mono chip after the title ("ALWAYS SENT" on the messages, prototype `mainTag`). */
  tag?: string;
  /** The (i) hint after the title: a tooltip that explains the step (prototype `data-fw-tip`). */
  hint?: string;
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
  tag,
  hint,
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
      className="group/section before:bg-border relative scroll-mt-4 ps-12 pb-8 before:absolute before:start-4.25 before:top-10 before:bottom-0 before:w-0.5 last:before:hidden"
    >
      <span
        aria-hidden
        className="bg-tone-butter text-tone-butter-foreground border-hard absolute start-0.25 top-1 flex size-8.5 -rotate-4 items-center justify-center rounded-md border-[1.5px] [&_svg]:size-4"
      >
        {icon ?? (StepIcon ? <StepIcon /> : null)}
      </span>
      <div className="flex min-h-9 items-center gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <h3 id={titleId} className="text-[0.9375rem] leading-tight font-bold">
            {title}
          </h3>
          {tag ? (
            <span
              data-slot="pill"
              className="bg-tone-lavender text-tone-lavender-foreground rounded-full px-2 font-mono text-[0.59375rem] leading-4.5 font-medium tracking-[0.06em] whitespace-nowrap uppercase"
            >
              {tag}
            </span>
          ) : null}
          {hint ? <SectionHint text={hint} /> : null}
        </div>
        {action}
      </div>
      {help ? (
        <p className="text-muted-foreground mt-1 text-[0.8125rem] leading-snug">{help}</p>
      ) : null}
      {children ? <div className="mt-3 flex flex-col gap-3">{children}</div> : null}
    </section>
  );
}

/** The (i) after a section title: muted until the section is hovered, its text in a tooltip. */
export function SectionHint({ text }: { text: string }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {/* A button, so a click inside a switch row's label reads the hint, never flips it. */}
          <button
            type="button"
            aria-label={text}
            data-slot="pill"
            className="text-muted-foreground hover:bg-tone-lavender hover:text-tone-lavender-foreground focus-visible:bg-tone-lavender focus-visible:text-tone-lavender-foreground -my-0.5 inline-flex size-5.5 flex-none cursor-help items-center justify-center rounded-full opacity-60 transition-opacity group-focus-within/section:opacity-100 group-hover/section:opacity-100"
          >
            <Info aria-hidden className="size-4" />
          </button>
        </TooltipTrigger>
        <TooltipContent>{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
