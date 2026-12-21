import { type ReactNode, useId } from 'react';

import { cn } from '@/lib/utils.ts';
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
  /** A pill after the title and its tag ("Creator" on a part the plan leaves off), as `SwitchRow`'s. */
  badge?: ReactNode;
  /** The (i) hint after the title: a tooltip that explains the step (prototype `data-fw-tip`). */
  hint?: string;
  help?: ReactNode;
  /** A switch or button at the title's end. */
  action?: ReactNode;
  children?: ReactNode;
  /** Pointer entered the section — the preview follows it (L28). */
  onHover?: SectionHover;
  /**
   * An optional step's switch state: the step is drawn as its own card (prototype
   * `data-fw-opt`) — solid with a mint tile when on, dashed with a muted title when off.
   */
  on?: boolean;
  /** Overrides the section's test id (a step drawn as two cards, like email and phone). */
  testId?: string;
}

/** The step tile's tone: butter for the start, lilac for the messages, mint or dashed for an option. */
function nodeTone(step: SectionShellProps['step'], on: boolean | undefined) {
  if (on === true) return 'bg-tone-mint text-tone-mint-foreground border-hard -rotate-4';
  if (on === false) return 'bg-card text-muted-foreground border-dashed';
  if (step === 'messages')
    return 'bg-tone-lavender text-tone-lavender-foreground border-hard rotate-4';
  return 'bg-tone-butter text-tone-butter-foreground border-hard -rotate-4';
}

/**
 * One builder section on the timeline (automation-builder.md › Timeline body): a 34px tile on
 * a 2px rail, the title and help, then the section's content — inside a card of its own when
 * the step is optional (`on`). `data-step` feeds the scroll-spy and the rail jumps.
 */
export function SectionShell({
  step,
  icon,
  title,
  tag,
  badge,
  hint,
  help,
  action,
  children,
  onHover,
  on,
  testId,
}: SectionShellProps) {
  const titleId = useId();
  const StepIcon = step === 'trigger' ? null : STEP_ICON[step];
  return (
    <section
      data-step={step}
      data-testid={testId ?? IDS.section(step)}
      aria-labelledby={titleId}
      onPointerEnter={() => onHover?.(step)}
      // Typing in a section moves the preview too (editing messages shows the DM thread).
      onFocus={() => onHover?.(step)}
      className="group/section before:bg-border relative scroll-mt-4 ps-12 pb-3 before:absolute before:start-4 before:top-10 before:bottom-0 before:w-0.5 last:pb-0 last:before:hidden"
    >
      <span
        aria-hidden
        className={cn(
          'absolute start-0 top-1 flex size-8.5 items-center justify-center rounded-md border-[1.5px] transition-transform [&_svg]:size-4',
          nodeTone(step, on),
        )}
      >
        {icon ?? (StepIcon ? <StepIcon /> : null)}
      </span>
      <div
        data-slot={on === undefined ? undefined : 'card'}
        className={cn(
          on === undefined && 'py-1',
          on === true && 'bg-card rounded-lg border-[1.5px] p-3',
          on === false && 'rounded-lg border-[1.5px] border-dashed p-3',
        )}
      >
        <div
          className={cn(
            'flex items-center gap-3',
            on === undefined ? 'min-h-6.5' : 'min-h-7.5',
          )}
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <h3
              id={titleId}
              className={cn(
                'text-[0.90625rem] leading-[1.3] font-bold',
                on === false && 'text-muted-foreground',
              )}
            >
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
            {badge}
            {hint ? <SectionHint text={hint} /> : null}
          </div>
          {action}
        </div>
        {help ? (
          <p className="text-muted-foreground mt-px text-[0.78125rem] leading-[1.4]">
            {help}
          </p>
        ) : null}
        {children ? (
          <div className="mt-2.25 flex flex-col gap-2.5">{children}</div>
        ) : null}
      </div>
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
